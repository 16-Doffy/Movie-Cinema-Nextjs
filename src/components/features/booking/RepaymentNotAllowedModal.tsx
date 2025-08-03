"use client";

import { X, AlertCircle } from 'lucide-react';

interface RepaymentNotAllowedModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderStatus: string;
}

export default function RepaymentNotAllowedModal({ isOpen, onClose, orderStatus }: RepaymentNotAllowedModalProps) {
  if (!isOpen) return null;

  const getStatusMessage = (status: string) => {
    switch (status.toLowerCase()) {
      case 'success':
        return 'Đơn hàng này đã được thanh toán thành công. Không thể thanh toán lại.';
      case 'failed':
        return 'Đơn hàng này đã thất bại. Vui lòng tạo đơn hàng mới.';
      default:
        return `Đơn hàng này có trạng thái "${status}". Chỉ có thể thanh toán lại cho đơn hàng đang chờ xử lý.`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Không thể thanh toán lại</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <AlertCircle className="w-6 h-6 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
            <div className="text-yellow-800">
              <p className="font-medium mb-2">Thông báo</p>
              <p className="text-sm">{getStatusMessage(orderStatus)}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
} 