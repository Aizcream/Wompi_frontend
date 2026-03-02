import { describe, it, expect, vi, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import productReducer, {
  fetchProducts,
  fetchProductById,
  clearCurrentProduct,
} from "./productSlice";
import apiClient from "../services/apiClient";

vi.mock("../services/apiClient");

describe("productSlice", () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        products: productReducer,
      },
    });
    vi.clearAllMocks();
  });

  const initialState = {
    products: [],
    currentProduct: null,
    status: "idle",
    error: null,
  };

  it("should handle initial state", () => {
    expect(store.getState().products).toEqual(initialState);
  });

  it("should handle clearCurrentProduct", () => {
    // Setup a state with a product
    store.dispatch({
      type: "products/fetchProductById/fulfilled",
      payload: { id: "1", name: "Laptop" },
    });
    expect(store.getState().products.currentProduct).not.toBeNull();

    // Clear it
    store.dispatch(clearCurrentProduct());
    expect(store.getState().products.currentProduct).toBeNull();
  });

  describe("fetchProducts thunk", () => {
    it("should handle successful fetch", async () => {
      const mockProducts = [
        { id: "1", name: "P1" },
        { id: "2", name: "P2" },
      ];
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { data: mockProducts },
      });

      const promise = store.dispatch(fetchProducts());
      expect(store.getState().products.status).toBe("loading");

      await promise;

      const state = store.getState().products;
      expect(state.status).toBe("succeeded");
      expect(state.products).toEqual(mockProducts);
      expect(apiClient.get).toHaveBeenCalledWith("/products");
    });

    it("should handle failed fetch", async () => {
      vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));

      await store.dispatch(fetchProducts());

      const state = store.getState().products;
      expect(state.status).toBe("failed");
      expect(state.error).toBe("Network Error");
    });
  });

  describe("fetchProductById thunk", () => {
    it("should handle successful fetch", async () => {
      const mockProduct = { id: "1", name: "P1" };
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { data: mockProduct },
      });

      const promise = store.dispatch(fetchProductById("1"));
      expect(store.getState().products.status).toBe("loading");

      await promise;

      const state = store.getState().products;
      expect(state.status).toBe("succeeded");
      expect(state.currentProduct).toEqual(mockProduct);
      expect(apiClient.get).toHaveBeenCalledWith("/products/1");
    });
  });
});
