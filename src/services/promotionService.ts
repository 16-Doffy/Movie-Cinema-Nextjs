const API_BASE = "https://benestjs-production.up.railway.app/promotion";

const DEFAULT_ACCESS_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2NvdW50X2lkIjoiN2IyNTgzOTQtNDhiZS0xMWYwLTkyM2MtYTJhYWNmMWE0YjhjIiwidXNlcm5hbWUiOiJ1c2VyMDIiLCJyb2xlX2lkIjozLCJpYXQiOjE3NTAxMzY1MTQsImV4cCI6MTc1MDE0NzMxNH0.qcJp1IE06_jQ2SG13JYFkkOGk86620w8aCPkcsb918A";

export const createPromotion = async (
  promotion: any,
  token: string = DEFAULT_ACCESS_TOKEN
) => {
  const { id, ...body } = promotion;
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Failed to create");
};

export const updatePromotion = async (
  promotion: any,
  token: string = DEFAULT_ACCESS_TOKEN
) => {
  const { id, ...body } = promotion;
  const res = await fetch(`${API_BASE}/${promotion.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Failed to update");
};

export const deletePromotion = async (
  id: number,
  token: string = DEFAULT_ACCESS_TOKEN
) => {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error("Failed to delete");
};
