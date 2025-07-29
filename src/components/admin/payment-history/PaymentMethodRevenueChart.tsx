import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { paymentMethodsApi } from "@/api/modules/payment-methods";
import { DailyOrderReport } from "@/api/modules/payment-methods";
import Spinner from "@/components/ui/Spinner";

interface PaymentMethodRevenueChartProps {
  selectedDate: string;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active: boolean;
  payload: any;
  label: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-lg px-4 py-2 bg-white shadow-lg"
        style={{ color: "#34d399", fontWeight: 600 }}
      >
        <div style={{ color: "#d29f67", fontWeight: 500 }}>{label}</div>
        <div>Revenue : {Number(payload[0].value).toLocaleString()}</div>
      </div>
    );
  }
  return null;
};

const PaymentMethodRevenueChart: React.FC<PaymentMethodRevenueChartProps> = ({
  selectedDate,
}) => {
  const [data, setData] = useState<DailyOrderReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedDate) return;
    setLoading(true);
    setError(null);
    paymentMethodsApi
      .getDailyOrderReport(selectedDate)
      .then((res) => {
        setData(res.data || []);
      })
      .catch((err) => {
        setError("Failed to load data");
      })
      .finally(() => setLoading(false));
  }, [selectedDate]);

  // Khi truyền vào BarChart, chuyển totalRevenue sang number
  const chartData = data.map((item) => ({
    ...item,
    totalRevenue: Number(item.totalRevenue),
  }));

  return (
    <div className="w-full bg-background rounded-2xl p-6 shadow-lg mt-8">
      <h3 className="text-2xl font-bold mb-4">Revenue by Payment Method</h3>
      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <Spinner />
        </div>
      ) : error ? (
        <div className="text-center text-red-500 py-8">{error}</div>
      ) : (
        <ResponsiveContainer width="100%" height={350}>
          <BarChart
            data={chartData}
            margin={{ top: 16, right: 24, left: 0, bottom: 16 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="paymentMethod" />
            <YAxis tickFormatter={(v) => v.toLocaleString()} />
            <Tooltip
              content={<CustomTooltip active={false} payload={[]} label="" />}
            />
            <Legend />
            <Bar dataKey="totalRevenue" name="Revenue" fill="#34d399" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default PaymentMethodRevenueChart;
