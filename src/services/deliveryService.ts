import axios from "axios";

export interface Delivery {
  id: string;
  transactionId: string;
  status:
    | "PENDING"
    | "PREPARING"
    | "IN_TRANSIT"
    | "DELIVERED"
    | "RETURNED"
    | "LOST";
  shippingCompany?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const getDeliveryByTransactionId = async (
  transactionId: string,
): Promise<Delivery | null> => {
  try {
    const response = await axios.get(
      `${API_URL}/deliveries/track/${transactionId}`,
    );
    return response.data.data;
  } catch (error: any) {
    if (error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};
