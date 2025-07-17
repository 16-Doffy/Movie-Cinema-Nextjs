import { ProductManagementClient } from "./ProductManagementClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products",
  description: "Manage products, food, and beverages",
};
export default function ProductsPage() {
  return <ProductManagementClient />;
}
