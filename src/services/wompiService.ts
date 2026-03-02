import axios from "axios";

// ─── Wompi Sandbox Configuration ────────────────────────────────
const WOMPI_BASE_URL = "https://api-sandbox.co.uat.wompi.dev/v1";
const WOMPI_PUBLIC_KEY = import.meta.env.VITE_WOMPI_PUBLIC_KEY as string;
const WOMPI_INTEGRITY_SECRET = import.meta.env
  .VITE_WOMPI_INTEGRITY_SECRET as string;

const wompiClient = axios.create({
  baseURL: WOMPI_BASE_URL,
  timeout: 15000,
});

// ─── Types ──────────────────────────────────────────────────────

export interface TokenizeCardRequest {
  number: string;
  cvc: string;
  exp_month: string;
  exp_year: string;
  card_holder: string;
}

export interface TokenizeCardResponse {
  status: string;
  data: {
    id: string;
    brand: string;
    name: string;
    last_four: string;
    exp_year: string;
    exp_month: string;
    card_holder: string;
  };
}

export interface AcceptanceTokens {
  acceptanceToken: string;
  personalAuthToken: string;
  privacyPermalink: string;
  personalDataPermalink: string;
}

export interface CreateTransactionRequest {
  acceptance_token: string;
  accept_personal_auth: string;
  amount_in_cents: number;
  currency: string;
  signature: string;
  customer_email: string;
  customer_data?: {
    full_name: string;
    phone_number: string;
  };
  shipping_address?: {
    address_line_1: string;
    city: string;
    country: string;
    region: string;
    phone_number: string;
  };
  reference: string;
  payment_method: {
    type: "CARD";
    installments: number;
    token: string;
  };
}

export interface WompiTransaction {
  id: string;
  status: "PENDING" | "APPROVED" | "DECLINED" | "VOIDED" | "ERROR";
  status_message: string | null;
  amount_in_cents: number;
  reference: string;
  currency: string;
  payment_method_type: string;
  created_at: string;
}

// ─── Service Functions ──────────────────────────────────────────

/**
 * Step 1: Tokenize a credit/debit card.
 * Uses the PUBLIC key for authentication.
 */
export async function tokenizeCard(
  cardData: TokenizeCardRequest,
): Promise<string> {
  const response = await wompiClient.post<TokenizeCardResponse>(
    "/tokens/cards",
    cardData,
    {
      headers: { Authorization: `Bearer ${WOMPI_PUBLIC_KEY}` },
    },
  );
  return response.data.data.id;
}

/**
 * Step 2: Get acceptance tokens from the merchant endpoint.
 */
export async function getAcceptanceTokens(): Promise<AcceptanceTokens> {
  const response = await wompiClient.get(`/merchants/${WOMPI_PUBLIC_KEY}`);
  const { presigned_acceptance, presigned_personal_data_auth } =
    response.data.data;

  return {
    acceptanceToken: presigned_acceptance.acceptance_token,
    personalAuthToken: presigned_personal_data_auth.acceptance_token,
    privacyPermalink: presigned_acceptance.permalink,
    personalDataPermalink: presigned_personal_data_auth.permalink,
  };
}

/**
 * Step 3: Generate the SHA-256 integrity signature.
 * Format: "<Reference><AmountInCents><Currency><IntegritySecret>"
 */
export async function generateIntegritySignature(
  reference: string,
  amountInCents: number,
  currency: string,
): Promise<string> {
  const concatenated = `${reference}${amountInCents}${currency}${WOMPI_INTEGRITY_SECRET}`;
  const encoded = new TextEncoder().encode(concatenated);
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Step 4: Create the transaction in Wompi.
 * Uses the PRIVATE key for authentication.
 */
export async function createTransaction(
  data: CreateTransactionRequest,
): Promise<WompiTransaction> {
  const response = await wompiClient.post("/transactions", data, {
    headers: {
      Authorization: `Bearer ${WOMPI_PUBLIC_KEY}`,
    },
  });
  return response.data.data;
}

/**
 * Step 5: Check the status of a transaction.
 */
export async function getTransactionStatus(
  transactionId: string,
): Promise<WompiTransaction> {
  const response = await wompiClient.get(`/transactions/${transactionId}`);
  return response.data.data;
}

/**
 * Generate a unique reference for the transaction.
 */
export function generateReference(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `WOMPI-${timestamp}-${random}`;
}
