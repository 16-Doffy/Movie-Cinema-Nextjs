"use client";

import React from "react";
import OrderManagement from "@/components/admin/order-management/OrderManagement";

const OrdersPage: React.FC = () => {
  return (
    <div className="p-6">
      <OrderManagement />
    </div>
  );
};

export default OrdersPage;
