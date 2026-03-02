import { configureStore } from "@reduxjs/toolkit";
import { describe, it, expect, vi, beforeEach } from "vitest";
import wompiReducer, { processWompiPayment, resetWompi } from "./wompiSlice";
import checkoutReducer, {
  selectProduct,
  setShippingInfo,
} from "./checkoutSlice";
import * as wompiService from "../services/wompiService";
import * as transactionService from "../services/transactionService";

// Mock the services
vi.mock("../services/wompiService");
vi.mock("../services/transactionService");

describe("wompiSlice", () => {
  let store: any;

  beforeEach(() => {
    // Re-create the store before each test to have a clean state
    store = configureStore({
      reducer: {
        wompi: wompiReducer,
        checkout: checkoutReducer,
      },
    });
    vi.clearAllMocks();
  });

  it("should handle initial state", () => {
    const initialState = store.getState().wompi;
    expect(initialState).toEqual({
      status: "idle",
      transaction: null,
      trackingId: null,
      errorMessage: null,
    });
  });

  it("should handle resetWompi action", () => {
    store.dispatch({ type: "wompi/processPayment/pending" });
    expect(store.getState().wompi.status).toBe("tokenizing");
    store.dispatch(resetWompi());
    expect(store.getState().wompi.status).toBe("idle");
  });

  describe("processWompiPayment thunk", () => {
    const mockCardData = {
      number: "4242424242424242",
      cvc: "123",
      expMonth: "12",
      expYear: "26",
      cardHolder: "JOHN DOE",
      installments: 1,
    };

    const mockProduct = {
      id: "prod-1",
      name: "Test Laptop",
      price: 1500,
      image: "test.png",
      thumbnail: "test.png",
      gallery: [],
      variants: [],
      color: "Black",
      features: [],
      description: "A test laptop",
      stock: 10,
      imageUrl: "test.png",
      category: "electronics",
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const mockShippingInfo = {
      address: "123 Test St",
      city: "Bogota",
      region: "Cundinamarca",
      email: "test@example.com",
      fullName: "John Doe",
      phone: "3001234567",
    };

    it("should reject if product or shipping info is missing", async () => {
      const result = await store.dispatch(processWompiPayment(mockCardData));
      expect(result.type).toBe("wompi/processPayment/rejected");
      expect(result.payload).toBe("Faltan datos del producto o envío.");
      expect(store.getState().wompi.status).toBe("error");
    });

    it("should complete the payment flow successfully when approved", async () => {
      // Setup the checkout state
      store.dispatch(selectProduct({ product: mockProduct, quantity: 2 })); // total 3000
      store.dispatch(setShippingInfo(mockShippingInfo));

      // Mock Wompi Service responses
      vi.mocked(wompiService.tokenizeCard).mockResolvedValue("tok_test_123");
      vi.mocked(wompiService.getAcceptanceTokens).mockResolvedValue({
        acceptanceToken: "acc_token_1",
        personalAuthToken: "per_auth_1",
        privacyPermalink: "link",
        personalDataPermalink: "link",
      });
      vi.mocked(wompiService.generateReference).mockReturnValue("ref_123");
      vi.mocked(wompiService.generateIntegritySignature).mockResolvedValue(
        "sig_123",
      );

      const mockInitialTransaction = {
        id: "trn_123",
        status: "PENDING",
        reference: "ref_123",
        amount_in_cents: 300000,
        payment_method_type: "CARD",
      };

      const mockFinalTransaction = {
        ...mockInitialTransaction,
        status: "APPROVED",
      };

      vi.mocked(wompiService.createTransaction).mockResolvedValue(
        mockInitialTransaction as any,
      );
      vi.mocked(wompiService.getTransactionStatus).mockResolvedValue(
        mockFinalTransaction as any,
      );

      // Mock Backend Service responses
      vi.mocked(transactionService.createBackendTransaction).mockResolvedValue({
        id: "bak_123",
      } as any);
      vi.mocked(
        transactionService.updateBackendTransactionStatus,
      ).mockResolvedValue({} as any);

      // Dispatch the thunk
      const promise = store.dispatch(processWompiPayment(mockCardData));

      // Check pending state
      expect(store.getState().wompi.status).toBe("tokenizing");

      await promise;

      // Verify the API calls were made correctly
      expect(wompiService.tokenizeCard).toHaveBeenCalledWith({
        number: "4242424242424242",
        cvc: "123",
        exp_month: "12",
        exp_year: "26",
        card_holder: "JOHN DOE",
      });
      expect(wompiService.getAcceptanceTokens).toHaveBeenCalled();
      expect(wompiService.generateIntegritySignature).toHaveBeenCalledWith(
        "ref_123",
        300000,
        "COP",
      );

      expect(wompiService.createTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          amount_in_cents: 300000,
          reference: "ref_123",
          payment_method: {
            type: "CARD",
            installments: 1,
            token: "tok_test_123",
          },
        }),
      );

      expect(wompiService.getTransactionStatus).toHaveBeenCalledWith("trn_123");
      expect(transactionService.createBackendTransaction).toHaveBeenCalled();
      expect(
        transactionService.updateBackendTransactionStatus,
      ).toHaveBeenCalledWith("bak_123", "APPROVED", "trn_123", "CARD");

      // Check final state
      const wompiState = store.getState().wompi;
      expect(wompiState.status).toBe("done");
      expect(wompiState.transaction).toEqual(mockFinalTransaction);
      expect(wompiState.trackingId).toEqual("bak_123");
    });

    it("should handle error during payment flow", async () => {
      // Setup the checkout state
      store.dispatch(selectProduct({ product: mockProduct, quantity: 1 }));
      store.dispatch(setShippingInfo(mockShippingInfo));

      // Mock an error during tokenization
      vi.mocked(wompiService.tokenizeCard).mockRejectedValue(
        new Error("Tokenization failed"),
      );

      await store.dispatch(processWompiPayment(mockCardData));

      // Check error state
      const wompiState = store.getState().wompi;
      expect(wompiState.status).toBe("error");
      expect(wompiState.errorMessage).toBe("Tokenization failed");
    });
  });
});
