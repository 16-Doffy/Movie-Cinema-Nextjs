const API_BASE = "https://benestjs-production.up.railway.app/promotion";

export const createPromotion = async (promotion: any, token: string) => {
  const { id, ...body } = promotion;
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let errorMessage = "Failed to create";
    try {
      const errorData = await res.json();
      if (errorData.message) {
        errorMessage = errorData.message;
      }
    } catch (parseError) {
      // If parsing fails, use the status text or default message
      console.error(
        "Error parsing error response in createPromotion:",
        parseError
      );
      errorMessage = res.statusText || "Failed to create";
    }
    throw new Error(errorMessage);
  }

  return res.json();
};

export const updatePromotion = async (promotion: any, token: string) => {
  const { id, ...body } = promotion;
  const res = await fetch(`${API_BASE}/${promotion.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let errorMessage = "Failed to update";
    try {
      const errorData = await res.json();
      if (errorData.message) {
        errorMessage = errorData.message;
      }
    } catch (parseError) {
      // If parsing fails, use the status text or default message
      console.error(
        "Error parsing error response in updatePromotion:",
        parseError
      );
      errorMessage = res.statusText || "Failed to update";
    }
    throw new Error(errorMessage);
  }

  return res.json();
};

export const deletePromotion = async (id: number, token: string) => {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    let errorMessage = "Failed to delete";
    try {
      const errorData = await res.json();
      if (errorData.message) {
        errorMessage = errorData.message;
      }
    } catch (parseError) {
      // If parsing fails, use the status text or default message
      console.error(
        "Error parsing error response in deletePromotion:",
        parseError
      );
      errorMessage = res.statusText || "Failed to delete";
    }
    throw new Error(errorMessage);
  }

  return res.json();
};
