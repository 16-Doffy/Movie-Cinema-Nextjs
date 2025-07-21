"use client";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { BarChart, CreditCard, DollarSign, Wallet } from "lucide-react";

const paymentMethods = ["momo", "vnpay", "zalopay", "visa", "paypal"];

export default function PurchaseDashboard() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date()
  );
  const [method, setMethod] = useState("all");

  const dummyData = {
    momo: 2150,
    vnpay: 1720,
    zalopay: 980,
    visa: 1310,
    paypal: 890,
  };

  const total = Object.values(dummyData).reduce((a, b) => a + b, 0);
  const summary =
    method === "all" ? total : dummyData[method as keyof typeof dummyData];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-white">Purchase Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-4">
            <Calendar
              selected={selectedDate}
              onSelect={setSelectedDate}
              mode="single"
            />
          </CardContent>
        </Card>

        <Card className="col-span-2">
          <CardContent className="p-6">
            <Tabs defaultValue="all" value={method} onValueChange={setMethod}>
              <TabsList className="grid grid-cols-6 gap-2">
                <TabsTrigger value="all">All</TabsTrigger>
                {paymentMethods.map((pm) => (
                  <TabsTrigger key={pm} value={pm}>
                    {pm.toUpperCase()}
                  </TabsTrigger>
                ))}
              </TabsList>
              <TabsContent value={method}>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                  <Card className="bg-muted text-white">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Summary</p>
                        <h2 className="text-2xl font-bold">
                          ${summary.toLocaleString()}
                        </h2>
                      </div>
                      <DollarSign className="w-6 h-6 text-green-500" />
                    </CardContent>
                  </Card>
                  <Card className="bg-muted text-white">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Total Payments
                        </p>
                        <h2 className="text-xl font-semibold">
                          {method === "all" ? Object.keys(dummyData).length : 1}
                        </h2>
                      </div>
                      <CreditCard className="w-6 h-6 text-blue-500" />
                    </CardContent>
                  </Card>
                  <Card className="bg-muted text-white">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Last Update
                        </p>
                        <h2 className="text-sm">
                          {new Date().toLocaleTimeString()}
                        </h2>
                      </div>
                      <Wallet className="w-6 h-6 text-yellow-400" />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Card className="bg-muted text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  Sales Chart (Coming soon)
                </h2>
                <p className="text-muted-foreground text-sm">
                  Payment performance over time
                </p>
              </div>
              <BarChart className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
