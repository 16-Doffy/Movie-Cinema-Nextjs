"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FoodItem, foodList } from "./FoodSelection.types";
import { styles } from "./FoodSelection.styles";

const FoodSelection: React.FC = () => {
  const [quantities, setQuantities] = useState<{ [id: number]: number }>({});
  const router = useRouter();

  const handleChange = (id: number, delta: number) => {
    setQuantities((prev) => {
      const newQty = (prev[id] || 0) + delta;
      return { ...prev, [id]: newQty < 0 ? 0 : newQty };
    });
  };

  const handleContinue = () => {
    localStorage.setItem("selected_food", JSON.stringify(quantities));
    router.push("/booking/confirmation");
  };

  const selectedItems = foodList.filter(item => (quantities[item.id] || 0) > 0);

  const totalPrice = selectedItems.reduce(
    (sum, item) => sum + (item.price * (quantities[item.id] || 0)),
    0
  );

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Add Food</h2>
      <div style={styles.foodContainer}>
        <table className="dark-info" style={styles.table}>
          <thead>
            <tr>
              <th style={styles.tableHeaderLeft}>Food and Drink list</th>
              <th style={styles.tableHeader}>Price</th>
              <th style={styles.tableHeader}>Quantity</th>
            </tr>
          </thead>
          <tbody>
            {foodList.map((item) => (
              <tr key={item.id} style={styles.tableRow}>
                <td style={styles.foodItemCell}>
                  <img src={item.image} alt={item.name} style={styles.foodImage} />
                  <span style={{ color: "#fff" }}>{item.name}</span>
                </td>
                <td style={{ color: "#fff", textAlign: "center" }}>
                  {item.price.toLocaleString()}đ
                </td>
                <td style={{ textAlign: "center" }}>
                  <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
                    <button
                      onClick={() => handleChange(item.id, -1)}
                      style={{
                        padding: "4px 12px",
                        background: "#e53955",
                        border: "none",
                        borderRadius: 4,
                        color: "#fff",
                        cursor: "pointer",
                      }}
                    >
                      -
                    </button>
                    <span style={{ color: "#fff", minWidth: 20 }}>
                      {quantities[item.id] || 0}
                    </span>
                    <button
                      onClick={() => handleChange(item.id, 1)}
                      style={{
                        padding: "4px 12px",
                        background: "#e53955",
                        border: "none",
                        borderRadius: 4,
                        color: "#fff",
                        cursor: "pointer",
                      }}
                    >
                      +
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div
          style={{
            marginTop: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ color: "#fff" }}>
            <div>Selected items: {selectedItems.length}</div>
            <div>Total: {totalPrice.toLocaleString()}đ</div>
          </div>
          <button
            onClick={handleContinue}
            disabled={selectedItems.length === 0}
            style={{
              padding: "8px 24px",
              background: selectedItems.length === 0 ? "#666" : "#e53955",
              border: "none",
              borderRadius: 8,
              color: "#fff",
              cursor: selectedItems.length === 0 ? "not-allowed" : "pointer",
            }}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodSelection;