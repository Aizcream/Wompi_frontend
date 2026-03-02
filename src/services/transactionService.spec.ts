import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createBackendTransaction,
  updateBackendTransactionStatus,
  type CreateBackendTransactionPayload,
} from "./transactionService";
import apiClient from "./apiClient";

vi.mock("./apiClient");

describe("transactionService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createBackendTransaction", () => {
    it("should send a POST request to create a transaction and return the data", async () => {
      const mockResponseData = {
        id: "txn_123",
        status: "PENDING",
        amount: 150000,
      };

      vi.mocked(apiClient.post).mockResolvedValue({
        data: { data: mockResponseData },
      });

      const payload: CreateBackendTransactionPayload = {
        email: "test@example.com",
        name: "John Doe",
        amount: 150000,
        items: [{ productId: "prod_1", quantity: 1, priceUnit: 150000 }],
      };

      const result = await createBackendTransaction(payload);

      expect(result).toEqual(mockResponseData);
      expect(apiClient.post).toHaveBeenCalledWith("/transactions", payload);
    });
  });

  describe("updateBackendTransactionStatus", () => {
    it("should send a PATCH request to update the status and return the data", async () => {
      const mockResponseData = {
        id: "txn_123",
        status: "APPROVED",
        amount: 150000,
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: { data: mockResponseData },
      });

      const result = await updateBackendTransactionStatus(
        "txn_123",
        "APPROVED",
        "prov_123",
        "CARD",
      );

      expect(result).toEqual(mockResponseData);
      expect(apiClient.patch).toHaveBeenCalledWith(
        "/transactions/txn_123/status",
        {
          status: "APPROVED",
          paymentProviderId: "prov_123",
          paymentMethod: "CARD",
        },
      );
    });

    it("should handle optional paymentProviderId and paymentMethod", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({ data: { data: {} } });

      await updateBackendTransactionStatus("txn_123", "DECLINED");

      expect(apiClient.patch).toHaveBeenCalledWith(
        "/transactions/txn_123/status",
        {
          status: "DECLINED",
          paymentProviderId: undefined,
          paymentMethod: undefined,
        },
      );
    });
  });
});
