"use client";

import React from "react";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { Product } from "@/api/modules/products";
import { Trash2, AlertTriangle } from "lucide-react";

interface ProductDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  product: Product | null;
  isDeleting: boolean;
}

export function ProductDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  product,
  isDeleting,
}: ProductDeleteModalProps) {
  if (!product) return null;

  const isHardDelete = product.is_deleted;
  const actionText = isHardDelete ? "permanently delete" : "delete";
  const warningText = isHardDelete
    ? "This action cannot be undone. The product will be permanently removed from the system."
    : "This product will be moved to the deleted items. You can restore it later if needed.";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${isHardDelete ? "Permanently Delete" : "Delete"} Product`}
      className="bg-gradient-to-br from-slate-800 to-slate-700"
    >
      <div className="p-6 ">
        <div className="flex items-center space-x-4 mb-6">
          <div
            className={`p-4 rounded-full ${
              isHardDelete
                ? "bg-gradient-to-br from-rose-900/50 to-rose-800/50 border border-rose-700"
                : "bg-gradient-to-br from-amber-900/50 to-amber-800/50 border border-amber-700"
            }`}
          >
            {isHardDelete ? (
              <Trash2 className="h-7 w-7 text-rose-400" />
            ) : (
              <AlertTriangle className="h-7 w-7 text-amber-400" />
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-primary/50">
              {isHardDelete ? "Permanently Delete Product" : "Delete Product"}
            </h3>
            <p className="text-sm text-slate-100 mt-1">
              Are you sure you want to {actionText} this product?
            </p>
          </div>
        </div>

        {/* Product Details */}
        <div className="bg-gradient-to-r from-slate-700 to-slate-600 rounded-xl p-5 mb-6 border border-slate-600">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-400">Name:</span>
              <span className="text-sm font-semibold text-slate-200">
                {product.name}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-400">
                Category:
              </span>
              <span className="text-sm font-semibold text-slate-200 capitalize">
                {product.category}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-400">Price:</span>
              <span className="text-sm font-bold text-amber-400">
                {new Intl.NumberFormat("vi-VN", {
                  style: "currency",
                  currency: "VND",
                }).format(parseFloat(product.price))}
              </span>
            </div>
            {product.category === "combo" && product.discount && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-slate-400">
                  Discount:
                </span>
                <span className="text-sm font-bold text-emerald-400">
                  {product.discount}%
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Warning */}
        <div
          className={`p-4 rounded-xl mb-6 border-l-4 ${
            isHardDelete
              ? "bg-gradient-to-r from-rose-900/30 to-rose-800/30 border-rose-500"
              : "bg-gradient-to-r from-amber-900/30 to-amber-800/30 border-amber-500"
          }`}
        >
          <p
            className={`text-sm font-medium ${
              isHardDelete ? "text-rose-300" : "text-amber-300"
            }`}
          >
            {warningText}
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            className="px-6 py-2 border-primary/60 text-primary/60   hover:bg-muted/50 bg-muted/50"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isDeleting}
            className={`px-6 py-2 flex items-center space-x-2 ${
              isHardDelete
                ? "bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white shadow-xl"
                : "bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white shadow-xl"
            }`}
          >
            <Trash2 className="h-4 w-4" />
            <span>
              {isDeleting
                ? "Deleting..."
                : isHardDelete
                ? "Delete Forever"
                : "Delete Product"}
            </span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
