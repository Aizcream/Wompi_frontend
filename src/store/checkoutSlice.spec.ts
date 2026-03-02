import { describe, it, expect } from "vitest";
import checkoutReducer, {
  setStep,
  selectProduct,
  setShippingInfo,
  setWompiToken,
  setTransactionStatus,
  resetCheckout,
} from "./checkoutSlice";

describe("checkoutSlice reducer", () => {
  const initialState = {
    currentStep: "PRODUCT" as const,
    selectedProduct: null,
    selectedQuantity: 1,
    shippingInfo: null,
    wompiTokenId: null,
    transactionStatus: "IDLE" as const,
  };

  it("should handle initial state", () => {
    expect(checkoutReducer(undefined, { type: "unknown" })).toEqual(
      initialState,
    );
  });

  it("should handle setStep", () => {
    const actual = checkoutReducer(initialState, setStep("SUMMARY"));
    expect(actual.currentStep).toEqual("SUMMARY");
  });

  it("should handle selectProduct", () => {
    const mockProduct = {
      id: "prod-1",
      name: "Mock Product",
      price: 100,
      image: "image.png",
      thumbnail: "image.png",
      gallery: [],
      variants: [],
      color: "Red",
      features: [],
      description: "A description",
      stock: 5,
      imageUrl: "image.png",
      category: "test",
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const actual = checkoutReducer(
      initialState,
      selectProduct({ product: mockProduct, quantity: 2 }),
    );
    expect(actual.selectedProduct).toEqual(mockProduct);
    expect(actual.selectedQuantity).toEqual(2);
    expect(actual.currentStep).toEqual("SHIPPING_PAYMENT");
  });

  it("should handle setShippingInfo", () => {
    const mockShipping = {
      address: "123 St",
      city: "City",
      region: "Region",
      email: "test@test.com",
      fullName: "Test User",
      phone: "123456",
    };
    const actual = checkoutReducer(initialState, setShippingInfo(mockShipping));
    expect(actual.shippingInfo).toEqual(mockShipping);
  });

  it("should handle setWompiToken", () => {
    const actual = checkoutReducer(initialState, setWompiToken("token_123"));
    expect(actual.wompiTokenId).toEqual("token_123");
  });

  it("should handle setTransactionStatus", () => {
    const actual = checkoutReducer(
      initialState,
      setTransactionStatus("APPROVED"),
    );
    expect(actual.transactionStatus).toEqual("APPROVED");
  });

  it("should handle resetCheckout", () => {
    const modifiedState = {
      currentStep: "RESULT" as const,
      selectedProduct: {
        id: "1",
        name: "P1",
        price: 10,
        image: "",
        thumbnail: "",
        gallery: [],
        variants: [],
        color: "",
        features: [],
        description: "",
        stock: 1,
        imageUrl: "",
        category: "test",
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      selectedQuantity: 2,
      shippingInfo: {
        address: "A",
        city: "C",
        region: "R",
        email: "E",
        fullName: "F",
        phone: "P",
      },
      wompiTokenId: "token",
      transactionStatus: "APPROVED" as const,
    };
    const actual = checkoutReducer(modifiedState, resetCheckout());
    expect(actual).toEqual(initialState);
  });
});
