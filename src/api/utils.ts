// src/api/utils.ts

export const BASE_URL = "https://benestjs-production.up.railway.app";

export const fetcher = async (...args: Parameters<typeof fetch>) => {
  const response = await fetch(...args);

  if (!response.ok) {
    let errorMessage = "An error occurred while fetching the data.";
    
    try {
      // Try to parse error response to get the 'msg' field
      const errorData = await response.json();
      if (errorData.msg) {
        errorMessage = errorData.msg;
      } else if (errorData.message) {
        errorMessage = errorData.message;
      } else if (typeof errorData === 'string') {
        errorMessage = errorData;
      }
    } catch (parseError) {
      // If JSON parsing fails, use default message or status text
      errorMessage = response.statusText || errorMessage;
    }
    
    const error = new Error(errorMessage);
    throw error;
  }

  return response.json();
};

export const buildUrl = (endpoint: string) => `${BASE_URL}${endpoint}`;

export const handleApiError = (error: unknown) => {
  console.error("API Error:", error);
  // Re-throw the error to preserve the message
  if (error instanceof Error) {
    throw error;
  }
  throw new Error("An unknown error occurred");
};
