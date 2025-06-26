import { useState } from "react";
import { Promotion } from "../../types/index";
import {
  validatePromotion,
  hasValidationErrors,
  ValidationErrors,
} from "../../utils/promotionValidation";

interface PromotionFormProps {
  initialData?: Promotion;
  onSubmit: (formData: Promotion) => void;
  onCancel: () => void;
  maxHeight?: string;
}

const PromotionForm = ({
  initialData,
  onSubmit,
  onCancel,
  maxHeight = "80vh",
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
      ? new Date(initialData.start_time).toISOString()
      : defaultStart.toISOString(),
    end_time: initialData?.end_time
      ? new Date(initialData.end_time).toISOString()
      : defaultEnd.toISOString(),
    exchange: Number(initialData?.exchange ?? 0),
    is_active: initialData?.is_active ?? true,
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);

    // Remove leading zeros from discount and exchange before validation/submission
    const safeFormData = {
      ...formData,
      discount:
        typeof formData.discount === "string"
          ? formData.discount.replace(/^0+(\d)/, "$1")
          : formData.discount,
    };

    const validationErrors = validatePromotion(safeFormData);

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    setErrors({});
    try {
      // Call onSubmit (synchronous)
      onSubmit(safeFormData);
    } catch (apiError: unknown) {
      console.log("API Error:", apiError); // Debug log

      let message = "Submission failed";

      // Handle Error objects (which is what our service functions throw)
      if (apiError instanceof Error) {
        message = apiError.message;
      }
      // Handle other error formats as fallback
      else if (apiError && typeof apiError === "object") {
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

  const handleFieldChange = (
    field: keyof Promotion,
    value: string | number | boolean | Date
  ) => {
    setFormData({ ...formData, [field]: value });

    if (errors[field as keyof ValidationErrors]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  let buttonLabel = "Create";
  if (isSubmitting) {
    buttonLabel = "Processing...";
  } else if (initialData) {
    buttonLabel = "Update";
  }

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
          maxHeight,
          scrollbarWidth: "none" /* Firefox */,
          msOverflowStyle: "none" /* Internet Explorer 10+ */,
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
              <p className="mt-1 text-sm text-white-600">{errors.title}</p>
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
              <p className="mt-1 text-sm text-white-600">{errors.detail}</p>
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
              <p className="mt-1 text-sm text-white-600">{errors.code}</p>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="discount"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Discount Level (%) *
              </label>
              <input
                id="discount"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={formData.discount}
                onChange={(e) => handleFieldChange("discount", e.target.value)}
                className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors ${
                  errors.discount ? "border-red-500" : "border-border"
                }`}
              />
              {errors.discount && (
                <p className="mt-1 text-sm text-white-600">{errors.discount}</p>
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
                <p className="mt-1 text-sm text-white-600">{errors.exchange}</p>
              )}
            </div>
          </div>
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
              value={new Date(formData.start_time).toISOString().slice(0, 16)}
              onChange={(e) =>
                handleFieldChange(
                  "start_time",
                  new Date(e.target.value).toISOString()
                )
              }
              className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors ${
                errors.start_time ? "border-red-500" : "border-border"
              }`}
            />
            {errors.start_time && (
              <p className="mt-1 text-sm text-white-600">{errors.start_time}</p>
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
              value={new Date(formData.end_time).toISOString().slice(0, 16)}
              onChange={(e) =>
                handleFieldChange(
                  "end_time",
                  new Date(e.target.value).toISOString()
                )
              }
              className={`w-full px-4 py-3 bg-input border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground transition-colors ${
                errors.end_time ? "border-red-500" : "border-border"
              }`}
            />
            {errors.end_time && (
              <p className="mt-1 text-sm text-white-600">{errors.end_time}</p>
            )}
          </div>
        </div>
      </div>
      <div className="flex gap-4 pt-4 mt-4 border-t border-border flex-shrink-0 bg-background/95 backdrop-blur-sm">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 focus:ring-2 focus:ring-ring focus:outline-none transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {buttonLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1 px-6 py-3 bg-muted text-foreground rounded-lg hover:opacity-80 focus:ring-2 focus:ring-ring focus:outline-none transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default PromotionForm;
