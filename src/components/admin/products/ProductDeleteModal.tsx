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
    <Modal isOpen={isOpen} onClose={onClose} title={`${isHardDelete ? 'Permanently Delete' : 'Delete'} Product`}>
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className={`p-3 rounded-full ${isHardDelete ? 'bg-red-100' : 'bg-yellow-100'}`}>
            {isHardDelete ? (
              <Trash2 className="h-6 w-6 text-red-600" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {isHardDelete ? 'Permanently Delete Product' : 'Delete Product'}
            </h3>
            <p className="text-sm text-gray-500">
              Are you sure you want to {actionText} this product?
            </p>
          </div>
        </div>

        {/* Product Details */}
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-500">Name:</span>
              <span className="text-sm text-gray-900">{product.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-500">Category:</span>
              <span className="text-sm text-gray-900">{product.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-500">Type:</span>
              <span className="text-sm text-gray-900 capitalize">{product.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-500">Price:</span>
              <span className="text-sm text-gray-900">
                {new Intl.NumberFormat('vi-VN', {
                  style: 'currency',
                  currency: 'VND'
                }).format(parseFloat(product.price))}
              </span>
            </div>
          </div>
        </div>

        {/* Warning */}
        <div className={`p-4 rounded-lg mb-6 ${isHardDelete ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'}`}>
          <p className={`text-sm ${isHardDelete ? 'text-red-800' : 'text-yellow-800'}`}>
            {warningText}
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant={isHardDelete ? "destructive" : "outline"}
            onClick={onConfirm}
            disabled={isDeleting}
            className={`flex items-center space-x-2 ${
              isHardDelete 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'text-red-600 border-red-300 hover:bg-red-50'
            }`}
          >
            <Trash2 className="h-4 w-4" />
            <span>
              {isDeleting 
                ? "Deleting..." 
                : isHardDelete 
                  ? "Delete Forever" 
                  : "Delete Product"
              }
            </span>
          </Button>
        </div>
      </div>
    </Modal>
  );
} 