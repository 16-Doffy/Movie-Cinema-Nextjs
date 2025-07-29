import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  paymentMethodsApi,
  DailyOrderReport,
} from "@/api/modules/payment-methods";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

export interface PaymentStatistic {
  method: string;
  successful: number;
  pending: number;
  failed: number;
  revenue: number;
  total: number;
}

const mapDailyToPaymentStats = (
  reports: DailyOrderReport[]
): PaymentStatistic[] => {
  const seen = new Set();
  return reports
    .filter((item) => {
      if (seen.has(item.paymentMethod)) return false;
      seen.add(item.paymentMethod);
      return true;
    })
    .map((item) => ({
      method: item.paymentMethod,
      successful: item.totalOrders - item.totalFail,
      pending: 0,
      failed: item.totalFail,
      revenue: Number(item.totalRevenue),
      total: item.totalOrders,
    }));
};

export function RevenueCard({ totalRevenue }: { totalRevenue: number }) {
  return (
    <Card className="mb-4 bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg">Total Revenue</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">
          {totalRevenue.toLocaleString("en-US")} ₫
        </div>
      </CardContent>
    </Card>
  );
}

export function PaymentRevenueBarChart({
  data,
}: {
  data: { method: string; revenue: number }[];
}) {
  const chartOptions = {
    chart: { type: "bar", toolbar: { show: false } },
    xaxis: { categories: data.map((d) => d.method) },
    colors: ["#38bdf8"],
    dataLabels: { enabled: false },
    plotOptions: { bar: { borderRadius: 4, columnWidth: "40%" } },
  };

  const chartSeries = [
    {
      name: "Revenue",
      data: data.map((d) => d.revenue),
    },
  ];

  return (
    <div className="bg-gray-800 rounded-lg p-4 mb-4">
      <div className="text-white font-semibold mb-2">
        Revenue by Payment Method
      </div>
      <ReactApexChart
        options={chartOptions as ApexOptions}
        series={chartSeries}
        type="bar"
        height={300}
      />
    </div>
  );
}

export function PaymentMethodList({
  data,
}: {
  data: {
    method: string;
    revenue: number;
    successful: number;
    failed: number;
  }[];
}) {
  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="text-white font-semibold mb-2">
        Payment Method Details
      </div>
      <ul>
        {data.map((item) => (
          <li
            key={item.method}
            className="flex justify-between items-center border-b border-gray-700 py-2"
          >
            <span className="font-medium">{item.method}</span>
            <span className="text-blue-400">
              {item.revenue.toLocaleString("en-US")} ₫
            </span>
            <span className="text-green-400">✔ {item.successful}</span>
            <span className="text-red-400">✖ {item.failed}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PaymentStatisticsSummary: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date()
  );
  const [statistics, setStatistics] = useState<PaymentStatistic[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!selectedDate) return;
      setLoading(true);
      try {
        const apiDate = format(selectedDate, "yyyy-MM-dd");
        const stats = await paymentMethodsApi.getDailyOrderReport(apiDate);
        setStatistics(mapDailyToPaymentStats(stats.data));
      } catch (error) {
        setStatistics([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedDate]);

  // Function to get color for payment method
  const getMethodColor = (method: string): string => {
    const colors: Record<string, string> = {
      Cash: "text-green-500",
      MoMo: "text-pink-500",
      PayPal: "text-blue-500",
      Paypal: "text-blue-500",
      Visa: "text-indigo-500",
      VNPay: "text-yellow-500",
      ZaloPay: "text-blue-400",
    };
    return colors[method] || "text-gray-400";
  };

  const totals = statistics.reduce(
    (acc, stat) => {
      acc.successful += stat.successful;
      acc.pending += stat.pending;
      acc.failed += stat.failed;
      acc.revenue += stat.revenue;
      acc.total += stat.total;
      return acc;
    },
    { successful: 0, pending: 0, failed: 0, revenue: 0, total: 0 }
  );

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <TrendingUp className="h-5 w-5 text-blue-400" />
          Payment Statistics Summary
        </CardTitle>
        <div className="mt-2">
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-[160px] justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate
                    ? format(selectedDate, "MM/dd/yyyy")
                    : "mm/dd/yyyy"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-300">
            <thead className="text-xs uppercase bg-gray-700 text-gray-300">
              <tr>
                <th scope="col" className="px-6 py-3 rounded-l-lg">
                  Payment Method
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-center text-green-400"
                >
                  Successful
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-center text-yellow-400"
                >
                  Pending
                </th>
                <th scope="col" className="px-6 py-3 text-center text-red-400">
                  Failed
                </th>
                <th scope="col" className="px-6 py-3 text-center text-blue-400">
                  Revenue
                </th>
                <th scope="col" className="px-6 py-3 text-center rounded-r-lg">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center">
                    Loading statistics...
                  </td>
                </tr>
              ) : (
                <>
                  {statistics.map((stat, index) => (
                    <tr
                      key={stat.method}
                      className={`border-b border-gray-700 ${
                        index % 2 === 0 ? "bg-gray-800" : "bg-gray-700"
                      }`}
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
                      <td className="px-6 py-4 text-center text-blue-400">
                        {stat.revenue.toLocaleString("en-US")}
                      </td>
                      <td className="px-6 py-4 text-center">{stat.total}</td>
                    </tr>
                  ))}
                  {!loading && statistics.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-4 text-center text-gray-400"
                      >
                        No data for this day
                      </td>
                    </tr>
                  )}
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
                    <td className="px-6 py-4 text-center text-blue-400">
                      {totals.revenue.toLocaleString("en-US")}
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
