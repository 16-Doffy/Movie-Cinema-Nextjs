import React, { useState } from "react";

export interface OrderFilterValues {
  search?: string;
  status?: string;
  paymentMethod?: string;
  startDate?: string;
  endDate?: string;
}

interface OrderAdvancedFiltersProps {
  filters: OrderFilterValues;
  onFilterChange: (filters: OrderFilterValues) => void;
  paymentMethods: { id: string | number; name: string }[];
  statusList: { value: string; label: string }[];
}

const quickStatus = ["success", "pending", "failed"];

const OrderAdvancedFilters: React.FC<OrderAdvancedFiltersProps> = ({
  filters,
  onFilterChange,
  paymentMethods,
  statusList,
}) => {
  const [search, setSearch] = useState(filters.search || "");
  const [status, setStatus] = useState(filters.status || "");
  const [paymentMethod, setPaymentMethod] = useState(
    filters.paymentMethod || ""
  );
  const [startDate, setStartDate] = useState(filters.startDate || "");
  const [endDate, setEndDate] = useState(filters.endDate || "");

  const handleQuickFilter = (type: string, value: string) => {
    if (type === "status") {
      setStatus(value);
      onFilterChange({ ...filters, status: value });
    } else if (type === "paymentMethod") {
      setPaymentMethod(value);
      onFilterChange({ ...filters, paymentMethod: value });
    }
  };

  const handleDateChange = (type: "start" | "end", value: string) => {
    if (type === "start") {
      setStartDate(value);
      onFilterChange({ ...filters, startDate: value });
    } else {
      setEndDate(value);
      onFilterChange({ ...filters, endDate: value });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({ ...filters, search });
  };

  const handleClear = () => {
    setSearch("");
    setStatus("");
    setPaymentMethod("");
    setStartDate("");
    setEndDate("");
    onFilterChange({
      search: "",
      status: "",
      paymentMethod: "",
      startDate: "",
      endDate: "",
    });
  };

  return (
    <div className="rounded-2xl bg-background/80 border border-primary/20 shadow-lg p-4 mb-6">
      <div className="flex flex-wrap gap-2 mb-3 items-center">
        <span className="font-semibold text-lg mr-2">Quick Filters:</span>
        {statusList.map((s) => (
          <button
            key={s.value}
            className={`px-3 py-1 rounded-full border text-sm font-medium transition-colors ${
              status === s.value
                ? "bg-primary text-white border-primary"
                : "bg-gray-800 text-gray-200 border-gray-700 hover:bg-primary/20"
            }`}
            onClick={() => handleQuickFilter("status", s.value)}
            type="button"
          >
            {s.label}
          </button>
        ))}
        <button
          className="ml-2 px-3 py-1 rounded-full border border-gray-600 text-gray-300 hover:bg-gray-700 transition-colors text-sm"
          onClick={handleClear}
          type="button"
        >
          Clear All
        </button>
      </div>
      <form
        className="flex flex-wrap gap-3 items-center"
        onSubmit={handleSearch}
      >
        <input
          type="text"
          placeholder="Search by customer, email, movie..."
          className="px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none"
          value={paymentMethod}
          onChange={(e) => {
            setPaymentMethod(e.target.value);
            onFilterChange({ ...filters, paymentMethod: e.target.value });
          }}
        >
          <option value="">All Payment Methods</option>
          {paymentMethods.map((pm) => (
            <option key={pm.id} value={pm.name}>
              {pm.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none"
          value={startDate}
          onChange={(e) => handleDateChange("start", e.target.value)}
        />
        <span className="text-gray-400">to</span>
        <input
          type="date"
          className="px-3 py-2 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none"
          value={endDate}
          onChange={(e) => handleDateChange("end", e.target.value)}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded bg-primary text-white font-semibold hover:bg-primary/90 transition-colors"
        >
          Search
        </button>
      </form>
    </div>
  );
};

export default OrderAdvancedFilters;
