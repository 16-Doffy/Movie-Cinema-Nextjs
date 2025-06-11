import { useState } from "react";
import { Promotion } from "../../types/index";

interface PromotionFormProps {
  initialData?: Promotion;
  onSubmit: (formData: Promotion) => void;
  onCancel: () => void;
}

const PromotionForm = ({
  initialData,
  onSubmit,
  onCancel,
}: PromotionFormProps) => {
  const [formData, setFormData] = useState<Promotion>({
    title: initialData?.title || "",
    detail: initialData?.detail || "",
    discount_level: initialData?.discount_level || 0,
    start_time: initialData?.start_time || new Date().toISOString(),
    end_time: initialData?.end_time || new Date().toISOString(),
    promotion_id: initialData?.promotion_id || "",
  });

  const handleSubmit = () => {
    onSubmit(formData);
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Description
        </label>
        <textarea
          value={formData.detail}
          onChange={(e) => setFormData({ ...formData, detail: e.target.value })}
          className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground resize-none"
          rows={3}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Discount Level (%) *
        </label>
        <input
          type="number"
          min="0"
          max="100"
          value={formData.discount_level}
          onChange={(e) =>
            setFormData({
              ...formData,
              discount_level: parseInt(e.target.value, 10),
            })
          }
          className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Start Date *
        </label>
        <input
          type="datetime-local"
          value={new Date(formData.start_time).toISOString().slice(0, 16)}
          onChange={(e) =>
            setFormData({
              ...formData,
              start_time: new Date(e.target.value).toISOString(),
            })
          }
          className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          End Date *
        </label>
        <input
          type="datetime-local"
          value={new Date(formData.end_time).toISOString().slice(0, 16)}
          onChange={(e) =>
            setFormData({
              ...formData,
              end_time: new Date(e.target.value).toISOString(),
            })
          }
          className="w-full px-4 py-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
        />
      </div>
      <div className="flex gap-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-6 py-3 border border-border rounded-lg text-foreground hover:bg-accent transition-colors duration-200"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all duration-300 font-semibold"
        >
          {initialData ? "Update" : "Create"}
        </button>
      </div>
    </div>
  );
};

export default PromotionForm;
