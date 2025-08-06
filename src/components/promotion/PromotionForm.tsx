import { useState, useEffect } from "react";
import { Promotion } from "../../api/types";
import {
  validatePromotion,
  hasValidationErrors,
  ValidationErrors,
  getDiscountValidationRules,
} from "../../utils/promotionValidation";
import { Gift } from "lucide-react";

type PromotionSubmitData = Omit<Promotion, "promotionType">;

interface PromotionFormProps {
  initialData?: Promotion;
  onSubmit: (formData: PromotionSubmitData) => void;
  onCancel: () => void;
  maxHeight?: string;
  loading?: boolean;
}

// Helper function to format date for datetime-local input
const formatDateTimeLocal = (dateString: string | null): string => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toISOString().slice(0, 16);
};

const PromotionForm = ({
  initialData,
  onSubmit,
  onCancel,
  maxHeight = "calc(100vh - 200px)",
  loading,
}: PromotionFormProps) => {
  const now = new Date();
  const defaultStart = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 1 day from now
  const defaultEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000); // 1 day 1 hour from now

  const [formData, setFormData] = useState<Promotion>({
    id: initialData?.id ?? 0,
    title: initialData?.title ?? "",
    detail: initialData?.detail ?? "",
    code: initialData?.code ?? "",
    discount: initialData?.discount?.toString() ?? "0",
    start_time: initialData?.start_time
      ? new Date(initialData.start_time).toISOString().slice(0, 16)
      : defaultStart.toISOString().slice(0, 16),
    end_time: initialData?.end_time
      ? new Date(initialData.end_time).toISOString().slice(0, 16)
      : defaultEnd.toISOString().slice(0, 16),
    exchange: Number(initialData?.exchange ?? 0),
    is_active: initialData?.is_active ?? true,
    promotion_type_id: initialData?.promotion_type_id ?? 1,
    promotionType: initialData?.promotionType ?? null,
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form data when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id,
        title: initialData.title,
        detail: initialData.detail,
        code: initialData.code,
        discount: initialData.discount?.toString() ?? "0",
        start_time: initialData.start_time
          ? new Date(initialData.start_time).toISOString().slice(0, 16)
          : defaultStart.toISOString().slice(0, 16),
        end_time: initialData.end_time
          ? new Date(initialData.end_time).toISOString().slice(0, 16)
          : defaultEnd.toISOString().slice(0, 16),
        exchange: Number(initialData.exchange ?? 0),
        is_active: initialData.is_active,
        promotion_type_id: initialData.promotion_type_id ?? 1,
        promotionType: initialData.promotionType,
      });
    }
  }, [initialData]);

  const handleFieldChange = (field: keyof Promotion, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error for this field when user starts typing
    if (errors[field as keyof ValidationErrors]) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  // Get discount field properties based on promotion type
  const getDiscountFieldProps = () => {
    const isPercentage = formData.promotion_type_id === 1;
    return {
      min: isPercentage ? "0" : "0",
      max: isPercentage ? "100" : "1000000", // 1M for amount
      step: isPercentage ? "0.01" : "1000", // 0.01% or 1000 VND
      placeholder: isPercentage ? "e.g., 20.5" : "e.g., 50000",
      label: isPercentage ? "Discount (%) *" : "Discount (VND) *",
    };
  };

  // Format discount preview similar to payment page
  const formatDiscountPreview = () => {
    const discountValue = parseFloat(String(formData.discount ?? "0"));
    if (formData.promotion_type_id === 1) {
      return `${discountValue.toFixed(0)}% off`;
    } else {
      return `${discountValue.toLocaleString()} ₫ off`;
    }
  };

  const discountProps = getDiscountFieldProps();

  let buttonLabel = "";
  if (isSubmitting) {
    buttonLabel = initialData ? "Updating..." : "Creating...";
  } else {
    buttonLabel = initialData ? "Update" : "Create";
  }

  const handleSubmit = async () => {
    setIsSubmitting(true);

    const safeFormData = {
      ...formData,
      discount:
        typeof formData.discount === "string"
          ? formData.discount.replace(/^0+(\d)/, "$1")
          : formData.discount,
      promotionType: formData.promotionType ?? null,
      // Convert datetime-local format back to ISO for API submission
      start_time: formData.start_time
        ? new Date(formData.start_time).toISOString()
        : null,
      end_time: formData.end_time
        ? new Date(formData.end_time).toISOString()
        : null,
    };

    const validationErrors = validatePromotion(safeFormData);

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    setErrors({});
    try {
      // Remove promotionType only before submitting to API
      const { promotionType, ...submitData } = safeFormData;
      onSubmit(submitData);
    } catch (apiError: unknown) {
      let message = "Submission failed";
      if (apiError instanceof Error) {
        message = apiError.message;
      } else if (apiError && typeof apiError === "object") {
        if ("message" in apiError && typeof apiError.message === "string") {
          message = apiError.message;
        }
      } else if (typeof apiError === "string") {
        message = apiError;
      }
      setErrors({
        general: message,
      });
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col h-full">
      {errors.general && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex-shrink-0">
          {errors.general}
        </div>
      )}
      <div
        className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide"
        style={{
          maxHeight: maxHeight,
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        <style>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        <div className="space-y-6 pb-4 pr-4">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Title *
            </label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => handleFieldChange("title", e.target.value)}
              className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors ${
                errors.title ? "border-red-500" : "border-border"
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="detail"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Description
            </label>
            <textarea
              id="detail"
              value={formData.detail}
              onChange={(e) => handleFieldChange("detail", e.target.value)}
              className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground resize-none transition-colors ${
                errors.detail ? "border-red-500" : "border-border"
              }`}
              rows={3}
            />
            {errors.detail && (
              <p className="mt-1 text-sm text-red-600">{errors.detail}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="code"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Promotion Code *
            </label>
            <input
              id="code"
              type="text"
              value={formData.code}
              onChange={(e) =>
                handleFieldChange("code", e.target.value.toUpperCase())
              }
              className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors ${
                errors.code ? "border-red-500" : "border-border"
              }`}
              placeholder="e.g., SAVE20"
            />
            {errors.code && (
              <p className="mt-1 text-sm text-red-600">{errors.code}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="type"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Type *
            </label>
            <select
              id="promotion_type_id"
              value={formData.promotion_type_id ?? 1}
              onChange={(e) =>
                handleFieldChange(
                  "promotion_type_id",
                  parseInt(e.target.value, 10)
                )
              }
              className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors `}
            >
              <option value={1}>Percentage</option>
              <option value={2}>Amount</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="discount"
                className="block text-sm font-medium text-foreground mb-2"
              >
                {discountProps.label}
              </label>
              <input
                id="discount"
                type="number"
                min={discountProps.min}
                max={discountProps.max}
                step={discountProps.step}
                value={formData.discount}
                onChange={(e) => handleFieldChange("discount", e.target.value)}
                placeholder={discountProps.placeholder}
                className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors ${
                  errors.discount ? "border-red-500" : "border-border"
                }`}
              />
              {errors.discount && (
                <p className="mt-1 text-sm text-red-600">{errors.discount}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="exchange"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Exchange Points *
              </label>
              <input
                id="exchange"
                type="number"
                min="0"
                value={formData.exchange}
                onChange={(e) =>
                  handleFieldChange(
                    "exchange",
                    parseInt(e.target.value, 10) || 0
                  )
                }
                className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors ${
                  errors.exchange ? "border-red-500" : "border-border"
                }`}
              />
              {errors.exchange && (
                <p className="mt-1 text-sm text-red-600">{errors.exchange}</p>
              )}
            </div>
          </div>

          {/* Discount Preview */}
          {formData.discount && parseFloat(String(formData.discount)) > 0 && (
            <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Gift className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">Preview:</span>
              </div>
              <div className="text-lg font-bold text-primary">
                {formatDiscountPreview()}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                This is how the discount will appear to users
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="start_time"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Start Date *
            </label>
            <input
              id="start_time"
              type="datetime-local"
              value={formData.start_time || ""}
              onChange={(e) => handleFieldChange("start_time", e.target.value)}
              className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors ${
                errors.start_time ? "border-red-500" : "border-border"
              }`}
            />

            {errors.start_time && (
              <p className="mt-1 text-sm text-red-600">{errors.start_time}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="end_time"
              className="block text-sm font-medium text-foreground mb-2"
            >
              End Date *
            </label>
            <input
              id="end_time"
              type="datetime-local"
              value={formData.end_time || ""}
              onChange={(e) => handleFieldChange("end_time", e.target.value)}
              className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors ${
                errors.end_time ? "border-red-500" : "border-border"
              }`}
            />

            {errors.end_time && (
              <p className="mt-1 text-sm text-red-600">{errors.end_time}</p>
            )}
          </div>
          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => handleFieldChange("is_active", e.target.checked)}
                className="rounded border-border focus:ring-2 focus:ring-ring"
              />
              <span className="text-sm font-medium text-foreground">
                Active Promotion
              </span>
            </label>
          </div>
        </div>
      </div>
      <div className="flex gap-4 pt-4 mt-4 border-t border-border flex-shrink-0 bg-background/95 backdrop-blur-sm">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting || loading}
          className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 focus:ring-2 focus:ring-ring focus:outline-none transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {buttonLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="flex-1 px-6 py-3 border border-border rounded-lg text-foreground hover:bg-accent transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default PromotionForm;
