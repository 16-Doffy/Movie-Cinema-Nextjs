import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

export interface PaymentStatistic {
  method: string;
  successful: number;
  pending: number;
  failed: number;
  total: number;
}

interface PaymentStatisticsSummaryProps {
  statistics: PaymentStatistic[];
  loading?: boolean;
}

const PaymentStatisticsSummary: React.FC<PaymentStatisticsSummaryProps> = ({
  statistics,
  loading = false,
}) => {
  // Calculate totals
  const totals = statistics.reduce(
    (acc, stat) => {
      acc.successful += stat.successful;
      acc.pending += stat.pending;
      acc.failed += stat.failed;
      acc.total += stat.total;
      return acc;
    },
    { successful: 0, pending: 0, failed: 0, total: 0 }
  );

  // Function to get color for payment method
  const getMethodColor = (method: string): string => {
    const colors: Record<string, string> = {
      Cash: "text-green-500",
      MoMo: "text-pink-500",
      PayPal: "text-blue-500",
      Visa: "text-indigo-500",
      VNPay: "text-yellow-500",
      ZaloPay: "text-blue-400",
    };
    return colors[method] || "text-gray-400";
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <TrendingUp className="h-5 w-5 text-blue-400" />
          Payment Statistics Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-300">
            <thead className="text-xs uppercase bg-gray-700 text-gray-300">
              <tr>
                <th scope="col" className="px-6 py-3 rounded-l-lg">
                  Payment Method
                </th>
                <th scope="col" className="px-6 py-3 text-center text-green-400">
                  Successful
                </th>
                <th scope="col" className="px-6 py-3 text-center text-yellow-400">
                  Pending
                </th>
                <th scope="col" className="px-6 py-3 text-center text-red-400">
                  Failed
                </th>
                <th scope="col" className="px-6 py-3 text-center rounded-r-lg">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center">
                    Loading statistics...
                  </td>
                </tr>
              ) : (
                <>
                  {statistics.map((stat, index) => (
                    <tr
                      key={stat.method}
                      className={`border-b border-gray-700 ${index % 2 === 0 ? "bg-gray-800" : "bg-gray-700"}`}
                    >
                      <td className="px-6 py-4 font-medium whitespace-nowrap">
                        <span className={getMethodColor(stat.method)}>
                          {stat.method}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-green-400">
                        {stat.successful}
                      </td>
                      <td className="px-6 py-4 text-center text-yellow-400">
                        {stat.pending}
                      </td>
                      <td className="px-6 py-4 text-center text-red-400">
                        {stat.failed}
                      </td>
                      <td className="px-6 py-4 text-center">{stat.total}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-900 font-semibold">
                    <td className="px-6 py-4">Total</td>
                    <td className="px-6 py-4 text-center text-green-400">
                      {totals.successful}
                    </td>
                    <td className="px-6 py-4 text-center text-yellow-400">
                      {totals.pending}
                    </td>
                    <td className="px-6 py-4 text-center text-red-400">
                      {totals.failed}
                    </td>
                    <td className="px-6 py-4 text-center">{totals.total}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentStatisticsSummary;