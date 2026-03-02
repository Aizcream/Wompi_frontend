import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type CheckoutStep =
  | "PRODUCT"
  | "SHIPPING_PAYMENT"
  | "SUMMARY"
  | "RESULT";

import type { Product } from "../services/productService";

interface ShippingInfo {
  address: string;
  city: string;
  region: string;
  email: string;
  fullName: string;
  phone: string;
}

interface CheckoutState {
  currentStep: CheckoutStep;
  selectedProduct: Product | null;
  selectedQuantity: number;
  shippingInfo: ShippingInfo | null;
  wompiTokenId: string | null;
  transactionStatus: "IDLE" | "PENDING" | "APPROVED" | "DECLINED" | "ERROR";
}

const initialState: CheckoutState = {
  currentStep: "PRODUCT",
  selectedProduct: null,
  selectedQuantity: 1,
  shippingInfo: null,
  wompiTokenId: null,
  transactionStatus: "IDLE",
};

export const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    setStep(state, action: PayloadAction<CheckoutStep>) {
      state.currentStep = action.payload;
    },
    selectProduct(
      state,
      action: PayloadAction<{ product: Product; quantity: number }>,
    ) {
      state.selectedProduct = action.payload.product;
      state.selectedQuantity = action.payload.quantity;
      state.currentStep = "SHIPPING_PAYMENT";
    },
    setShippingInfo(state, action: PayloadAction<ShippingInfo>) {
      state.shippingInfo = action.payload;
    },
    setWompiToken(state, action: PayloadAction<string>) {
      state.wompiTokenId = action.payload;
    },
    setTransactionStatus(
      state,
      action: PayloadAction<CheckoutState["transactionStatus"]>,
    ) {
      state.transactionStatus = action.payload;
    },
    resetCheckout() {
      return initialState;
    },
  },
});

export const {
  setStep,
  selectProduct,
  setShippingInfo,
  setWompiToken,
  setTransactionStatus,
  resetCheckout,
} = checkoutSlice.actions;
export default checkoutSlice.reducer;
