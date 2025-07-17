"use client";

import { buildUrl, fetcher, handleApiError } from "../utils";

export interface BarcodeScanResult {
  success: boolean;
  user?: {
    id: string;
    username?: string;
    email: string;
    score?: number;
  };
  code?: string;
  message: string;
  timestamp: Date;
}

export const barcodeApi = {
  /**
   * Scan barcode to get member information
   * @param code - The barcode code to scan
   * @returns BarcodeScanResult with user information if successful
   */
  scanBarcode: async (code: string): Promise<BarcodeScanResult> => {
    try {
      const data = await fetcher(
        buildUrl(`/barcode/scan?code=${encodeURIComponent(code)}`),
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      return data;
    } catch (error) {
      console.error("❌ Barcode scan failed:", error);
      handleApiError(error);
      throw error;
    }
  },
}; 