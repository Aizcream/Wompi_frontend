import apiClient from "./apiClient";

// ─── Types ──────────────────────────────────────────────────────

export interface CreateBackendTransactionPayload {
  email: string;
  name: string;
  phone?: string;
  documentNumber?: string;
  shippingAddress?: string;
  amount: number; // in COP (not cents)
  items: {
    productId: string;
    quantity: number;
    priceUnit: number;
    selectedVariant?: string;
  }[];
}

export interface BackendTransaction {
  id: string;
  status: string;
  amount: number;
  clientId: string;
  paymentProviderId: string | null;
  paymentMethod: string | null;
  shippingAddress: string | null;
  createdAt: string;
}

// ─── Service Functions ──────────────────────────────────────────

/**
 * Creates a transaction record in our backend DB with PENDING status.
 * Returns the internal UUID (our own DB id).
 */
export async function createBackendTransaction(
  payload: CreateBackendTransactionPayload,
): Promise<BackendTransaction> {
  const response = await apiClient.post("/transactions", payload);
  return response.data.data as BackendTransaction;
}

/**
 * Updates the transaction status in our backend DB and decrements
 * product stock atomically when status is APPROVED.
 */
export async function updateBackendTransactionStatus(
  transactionId: string,
  status: "APPROVED" | "DECLINED" | "VOIDED" | "ERROR" | "PENDING",
  paymentProviderId?: string,
  paymentMethod?: string,
): Promise<BackendTransaction> {
  const response = await apiClient.patch(
    `/transactions/${transactionId}/status`,
    {
      status,
      paymentProviderId,
      paymentMethod,
    },
  );
  return response.data.data as BackendTransaction;
}

/**
 * Gets the transaction info with its items
 */
export async function getBackendTransactionInfo(
  transactionId: string,
): Promise<any> {
  const response = await apiClient.get(`/transactions/${transactionId}`);
  return response.data.data;
}
