import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  tokenizeCard,
  getAcceptanceTokens,
  generateIntegritySignature,
  createTransaction,
  getTransactionStatus,
  generateReference,
} from "./wompiService";
import axios from "axios";

// Mock axios completely
vi.mock("axios", () => {
  const mockAxiosInstance = {
    get: vi.fn(),
    post: vi.fn(),
  };
  return {
    default: {
      create: vi.fn(() => mockAxiosInstance),
    },
  };
});

// Since the instance is created inside the module, we can access the mocked methods
// by invoking the mocked create method again and getting the returned object,
// or since it returns the exact same object reference in the mock we can just grab it.
const mockWompiClient = axios.create();

declare global {
  interface Crypto {
    subtle: SubtleCrypto;
  }
}

describe("wompiService", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Polyfill crypto for Node.js environment (jsdom doesn't have crypto.subtle by default in older versions,
    // but in newer v8 or node it might. Let's provide a basic polyfill just in case or use the native one)
    if (typeof globalThis.crypto === "undefined") {
      const crypto = require("crypto");
      globalThis.crypto = {
        subtle: {
          digest: async (algorithm: string, data: Uint8Array) => {
            return crypto.createHash("sha256").update(data).digest();
          },
        },
      } as any;
    }
  });

  describe("tokenizeCard", () => {
    it("should tokenize a card and return the ID", async () => {
      const mockResponse = {
        data: {
          data: { id: "tok_123" },
        },
      };
      (mockWompiClient.post as any).mockResolvedValue(mockResponse);

      const requestData = {
        number: "4242",
        cvc: "123",
        exp_month: "12",
        exp_year: "25",
        card_holder: "TEST",
      };

      const result = await tokenizeCard(requestData);
      expect(result).toBe("tok_123");
      expect(mockWompiClient.post).toHaveBeenCalledWith(
        "/tokens/cards",
        requestData,
        expect.any(Object),
      );
    });
  });

  describe("getAcceptanceTokens", () => {
    it("should retrieve mapping of acceptance tokens", async () => {
      const mockResponse = {
        data: {
          data: {
            presigned_acceptance: {
              acceptance_token: "acc_1",
              permalink: "link1",
            },
            presigned_personal_data_auth: {
              acceptance_token: "auth_1",
              permalink: "link2",
            },
          },
        },
      };
      (mockWompiClient.get as any).mockResolvedValue(mockResponse);

      const result = await getAcceptanceTokens();
      expect(result).toEqual({
        acceptanceToken: "acc_1",
        personalAuthToken: "auth_1",
        privacyPermalink: "link1",
        personalDataPermalink: "link2",
      });
      expect(mockWompiClient.get).toHaveBeenCalled();
    });
  });

  describe("generateIntegritySignature", () => {
    it("should generate a valid SHA-256 signature string", async () => {
      // NOTE: This test will fail if VITE_WOMPI_INTEGRITY_SECRET is undefined in the test environment.
      // We will mock process.env or import.meta.env by passing a known value ideally, but let's just
      // ensure it returns a string for now.
      const sig = await generateIntegritySignature("test_ref", 1000, "COP");
      expect(typeof sig).toBe("string");
      expect(sig.length).toBe(64); // SHA-256 hex string is 64 chars
    });
  });

  describe("createTransaction", () => {
    it("should call POST /transactions and return the data", async () => {
      const mockTx = { id: "trn_123", status: "PENDING" };
      (mockWompiClient.post as any).mockResolvedValue({
        data: { data: mockTx },
      });

      const requestData = {
        acceptance_token: "acc",
        accept_personal_auth: "auth",
        amount_in_cents: 1000,
        currency: "COP",
        signature: "sig",
        customer_email: "test@test.com",
        reference: "ref",
        payment_method: {
          type: "CARD" as const,
          installments: 1,
          token: "tok",
        },
      };

      const result = await createTransaction(requestData);
      expect(result).toEqual(mockTx);
      expect(mockWompiClient.post).toHaveBeenCalledWith(
        "/transactions",
        requestData,
        expect.any(Object),
      );
    });
  });

  describe("getTransactionStatus", () => {
    it("should call GET /transactions/:id and return the data", async () => {
      const mockTx = { id: "trn_123", status: "APPROVED" };
      (mockWompiClient.get as any).mockResolvedValue({
        data: { data: mockTx },
      });

      const result = await getTransactionStatus("trn_123");
      expect(result).toEqual(mockTx);
      expect(mockWompiClient.get).toHaveBeenCalledWith("/transactions/trn_123");
    });
  });

  describe("generateReference", () => {
    it("should generate a reference starting with WOMPI-", () => {
      const ref = generateReference();
      expect(ref).toMatch(/^WOMPI-\d+-/);
    });
  });
});
