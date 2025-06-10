"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  ArrowLeft,
  CreditCard,
  DollarSign,
  Smartphone,
  CheckCircle2,
  CheckCircle,
} from "lucide-react";
import { useHoldTimer } from "../useHoldTimer";

const paymentMethods = [
  {
    key: "paypal",
    label: "PayPal",
    icon: <DollarSign className="h-6 w-6 text-blue-500" />,
  },
  {
    key: "momo",
    label: "Momo",
    icon: <Smartphone className="h-6 w-6 text-pink-500" />,
  },
  {
    key: "visa",
    label: "Visa Card",
    icon: <CreditCard className="h-6 w-6 text-indigo-500" />,
  },
];

export default function PaymentPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { secondsLeft, expired } = useHoldTimer();

  const handlePay = async () => {
    if (!selected) {
      setError("Vui lòng chọn phương thức thanh toán.");
      return;
    }
    setIsPaying(true);
    setError(null);
    // Giả lập thông tin vé
    const ticketInfo = {
      ticketId: "123456",
      movieName: "The Dark Knight",
      showTime: "March 20, 2024 at 19:30",
      theater: "Theater 1 - IMAX",
      seats: ["A1", "A2"],
      price: 25.99,
    };
    localStorage.setItem("latest_ticket", JSON.stringify(ticketInfo));
    setTimeout(() => {
      router.push("/booking/success");
    }, 2000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      <div className="container mx-auto px-4 py-8 relative">
        {/* Back Button */}
        <div className="mb-8">
          <Link
            href="/booking/confirmation"
            className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-4 py-2 rounded-full transition-all duration-300 hover:shadow-lg group"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Quay lại xác nhận
          </Link>
        </div>

        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="w-full max-w-lg animate-fade-in">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 glass-effect-ultra rounded-full mb-6 border border-primary/30 animate-bubble-pulse shadow-xl">
                <CreditCard className="h-8 w-8 md:h-10 md:w-10 text-primary" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                Thanh toán
              </h1>
              <p className="text-sm md:text-base text-muted-foreground">
                Vui lòng chọn phương thức thanh toán để hoàn tất đặt vé
              </p>
            </div>

            <Card className="glass-effect-ultra border border-primary/20 shadow-2xl shadow-primary/10 animate-fade-in-up animation-delay-200">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-xl md:text-2xl text-center text-foreground">
                  Phương thức thanh toán
                </CardTitle>
                <CardDescription className="text-center text-sm md:text-base">
                  Chọn một trong các phương thức bên dưới
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.key}
                      className={`relative flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-200 focus:outline-none cursor-pointer glass-effect text-base md:text-lg font-medium space-y-2
                        ${selected === method.key ? "border-2 border-pink-500 bg-pink-500/10 shadow-[0_0_16px_4px_#ec4899] ring-8 ring-pink-400/80" : "border-primary/20 hover:border-primary/60"}
                      `}
                      onClick={() => setSelected(method.key)}
                      type="button"
                    >
                      {method.icon}
                      <span>{method.label}</span>
                      {selected === method.key && (
                        <CheckCircle className="absolute top-2 right-2 h-5 w-5 text-pink-500 bg-background rounded-full" />
                      )}
                    </button>
                  ))}
                </div>

                {error && (
                  <div className="flex items-center justify-center p-3 md:p-4 bg-destructive/10 text-destructive rounded-xl text-sm md:text-base">
                    {error}
                  </div>
                )}

                <Button
                  onClick={handlePay}
                  className="w-full h-10 md:h-12 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:scale-[1.02] font-medium text-base md:text-lg"
                  disabled={isPaying || expired}
                >
                  {isPaying ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                      Đang thanh toán...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                      Thanh toán
                    </div>
                  )}
                </Button>
                <div className="mt-4 text-center">
                  {expired ? (
                    <>
                      <span className="text-destructive font-semibold block mb-2">Hết thời gian giữ ghế. Vui lòng đặt lại!</span>
                      <Button asChild variant="outline" className="mt-2">
                        <Link href="/seat">Chọn lại ghế</Link>
                      </Button>
                    </>
                  ) : (
                    <span className="text-primary font-semibold">Thời gian giữ ghế: {Math.floor(secondsLeft/60).toString().padStart(2,'0')}:{(secondsLeft%60).toString().padStart(2,'0')}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
} 