import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  tokenizeCard,
  getAcceptanceTokens,
  generateIntegritySignature,
  createTransaction,
  getTransactionStatus,
  generateReference,
  type WompiTransaction,
  type TokenizeCardRequest,
} from "../services/wompiService";
import {
  createBackendTransaction,
  updateBackendTransactionStatus,
} from "../services/transactionService";
import type { RootState } from "./index";

// ─── Types ──────────────────────────────────────────────────────

interface CardData {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
  installments: number;
}

interface WompiState {
  status:
    | "idle"
    | "tokenizing"
    | "creating"
    | "polling"
    | "saving"
    | "done"
    | "error";
  transaction: WompiTransaction | null;
  trackingId: string | null;
  errorMessage: string | null;
}

const initialState: WompiState = {
  status: "idle",
  transaction: null,
  trackingId: null,
  errorMessage: null,
};

// ─── Async Thunk: Full Payment Flow ─────────────────────────────

/**
 * Orchestrates the complete payment flow:
 * 1. Tokenize credit card (Wompi)
 * 2. Get acceptance tokens (Wompi)
 * 3. Generate integrity signature
 * 4. Create transaction in Wompi
 * 5. Poll for final status (Wompi)
 * 6. Save transaction in our backend DB (PENDING)
 * 7. Update transaction status in our backend DB + decrement stock if APPROVED
 */
export const processWompiPayment = createAsyncThunk<
  { transaction: WompiTransaction; trackingId: string | null },
  CardData,
  { state: RootState; rejectValue: string }
>("wompi/processPayment", async (cardData, { getState, rejectWithValue }) => {
  try {
    const state = getState();
    const { selectedProduct, selectedQuantity, shippingInfo } = state.checkout;

    if (!selectedProduct || !shippingInfo) {
      return rejectWithValue("Faltan datos del producto o envío.");
    }

    // 1. Tokenize the card
    const tokenRequest: TokenizeCardRequest = {
      number: cardData.number,
      cvc: cardData.cvc,
      exp_month: cardData.expMonth,
      exp_year: cardData.expYear,
      card_holder: cardData.cardHolder,
    };
    const cardToken = await tokenizeCard(tokenRequest);

    // 2. Get acceptance tokens
    const acceptanceTokens = await getAcceptanceTokens();

    // 3. Generate reference and integrity signature
    const reference = generateReference();
    const amountInCents = selectedProduct.price * selectedQuantity * 100;
    const signature = await generateIntegritySignature(
      reference,
      amountInCents,
      "COP",
    );

    // 4. Create the transaction in Wompi
    const transaction = await createTransaction({
      acceptance_token: acceptanceTokens.acceptanceToken,
      accept_personal_auth: acceptanceTokens.personalAuthToken,
      amount_in_cents: amountInCents,
      currency: "COP",
      signature,
      customer_email: shippingInfo.email,
      customer_data: {
        full_name: shippingInfo.fullName,
        phone_number: shippingInfo.phone,
      },
      shipping_address: {
        address_line_1: shippingInfo.address,
        city: shippingInfo.city,
        country: "CO",
        region: shippingInfo.region,
        phone_number: shippingInfo.phone,
      },
      reference,
      payment_method: {
        type: "CARD",
        installments: cardData.installments,
        token: cardToken,
      },
    });

    // 5. Poll for final status (max 10 attempts, 2s apart)
    let finalTransaction = transaction;
    let attempts = 0;
    const maxAttempts = 10;

    while (finalTransaction.status === "PENDING" && attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      finalTransaction = await getTransactionStatus(finalTransaction.id);
      attempts++;
    }

    // 6. Save transaction in our backend DB with PENDING status first
    let backendTransactionId: string | null = null;
    try {
      const backendTx = await createBackendTransaction({
        email: shippingInfo.email,
        name: shippingInfo.fullName,
        phone: shippingInfo.phone,
        shippingAddress: `${shippingInfo.address}, ${shippingInfo.city}`,
        amount: selectedProduct.price * selectedQuantity,
        items: [
          {
            productId: selectedProduct.id,
            quantity: selectedQuantity,
            priceUnit: selectedProduct.price,
          },
        ],
      });
      backendTransactionId = backendTx.id;
    } catch (backendErr) {
      // Log but don't fail the whole flow if backend is unavailable
      console.error(
        "[wompiSlice] Failed to save transaction to backend:",
        backendErr,
      );
    }

    // 7. Update status in backend + decrement stock if APPROVED
    if (backendTransactionId) {
      try {
        await updateBackendTransactionStatus(
          backendTransactionId,
          finalTransaction.status,
          finalTransaction.id,
          finalTransaction.payment_method_type,
        );
      } catch (updateErr) {
        console.error(
          "[wompiSlice] Failed to update transaction status in backend:",
          updateErr,
        );
      }
    }

    return { transaction: finalTransaction, trackingId: backendTransactionId };
  } catch (error: any) {
    const message =
      error?.response?.data?.error?.message ||
      error?.message ||
      "Error procesando el pago";
    return rejectWithValue(message);
  }
});

// ─── Slice ──────────────────────────────────────────────────────

export const wompiSlice = createSlice({
  name: "wompi",
  initialState,
  reducers: {
    resetWompi() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(processWompiPayment.pending, (state) => {
        state.status = "tokenizing";
        state.errorMessage = null;
        state.transaction = null;
        state.trackingId = null;
      })
      .addCase(
        processWompiPayment.fulfilled,
        (
          state,
          action: PayloadAction<{
            transaction: WompiTransaction;
            trackingId: string | null;
          }>,
        ) => {
          state.status = "done";
          state.transaction = action.payload.transaction;
          state.trackingId = action.payload.trackingId;
        },
      )
      .addCase(processWompiPayment.rejected, (state, action) => {
        state.status = "error";
        state.errorMessage = action.payload || "Error desconocido";
      });
  },
});

export const { resetWompi } = wompiSlice.actions;
export default wompiSlice.reducer;
