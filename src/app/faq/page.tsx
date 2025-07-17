"use client";

import Link from "next/link";
import {
  ArrowLeft,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Ticket,
  CreditCard,
  Users,
  Clock,
  MapPin,
  Phone,
} from "lucide-react";
import { useState } from "react";

interface FAQItem {
  id: number;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  {
    id: 1,
    question: "Làm thế nào để đặt vé xem phim?",
    answer: "Bạn có thể đặt vé trực tuyến thông qua website của chúng tôi bằng cách chọn phim, suất chiếu, ghế ngồi và thanh toán. Bạn cũng có thể đặt vé trực tiếp tại quầy vé của rạp.",
    category: "booking"
  },
  {
    id: 2,
    question: "Tôi có thể hủy hoặc đổi vé đã đặt không?",
    answer: "Bạn có thể hủy hoặc đổi vé trước giờ chiếu ít nhất 2 tiếng. Phí hủy vé là 10% giá trị vé. Việc đổi vé có thể áp dụng phí chênh lệch nếu có.",
    category: "booking"
  },
  {
    id: 3,
    question: "Các phương thức thanh toán nào được chấp nhận?",
    answer: "Chúng tôi chấp nhận thanh toán bằng thẻ tín dụng/ghi nợ (Visa, MasterCard), ví điện tử (MoMo, ZaloPay, VNPay), và chuyển khoản ngân hàng.",
    category: "payment"
  },
  {
    id: 4,
    question: "Có chương trình ưu đãi cho thành viên không?",
    answer: "Có, chúng tôi có chương trình thành viên với nhiều ưu đãi như giảm giá vé, tích điểm đổi quà, ưu tiên đặt vé sớm, và nhiều khuyến mãi đặc biệt khác.",
    category: "membership"
  },
  {
    id: 5,
    question: "Giờ chiếu phim là từ mấy giờ đến mấy giờ?",
    answer: "Rạp mở cửa từ 9:00 sáng đến 23:00 tối hàng ngày. Suất chiếu đầu tiên thường bắt đầu từ 9:30 sáng và suất cuối kết thúc trước 23:00.",
    category: "general"
  },
  {
    id: 6,
    question: "Tôi có thể mang đồ ăn từ bên ngoài vào rạp không?",
    answer: "Để đảm bảo chất lượng dịch vụ và vệ sinh, chúng tôi không cho phép mang đồ ăn từ bên ngoài vào rạp. Tuy nhiên, rạp có quầy bán đồ ăn nhẹ và nước uống với giá hợp lý.",
    category: "general"
  },
  {
    id: 7,
    question: "Có chỗ đậu xe không?",
    answer: "Có, rạp có bãi đậu xe miễn phí cho khách hàng. Bãi xe được bảo vệ 24/7 và có camera an ninh.",
    category: "general"
  },
  {
    id: 8,
    question: "Làm thế nào để liên hệ với bộ phận chăm sóc khách hàng?",
    answer: "Bạn có thể liên hệ với chúng tôi qua hotline: 1900-xxxx, email: support@tixcine.com, hoặc trực tiếp tại quầy dịch vụ khách hàng trong rạp.",
    category: "support"
  },
  {
    id: 9,
    question: "Có giảm giá cho học sinh, sinh viên không?",
    answer: "Có, chúng tôi có chương trình giảm giá 20% cho học sinh, sinh viên khi xuất trình thẻ học sinh/sinh viên hợp lệ. Áp dụng cho các suất chiếu từ thứ 2 đến thứ 6.",
    category: "pricing"
  },
  {
    id: 10,
    question: "Rạp có phòng chiếu đặc biệt không?",
    answer: "Có, chúng tôi có phòng VIP với ghế massage, phòng couple, và phòng IMAX với âm thanh Dolby Atmos cho trải nghiệm xem phim tuyệt vời nhất.",
    category: "facilities"
  }
];

const categories = [
  { id: "all", name: "Tất cả", icon: <HelpCircle className="h-4 w-4" /> },
  { id: "booking", name: "Đặt vé", icon: <Ticket className="h-4 w-4" /> },
  { id: "payment", name: "Thanh toán", icon: <CreditCard className="h-4 w-4" /> },
  { id: "membership", name: "Thành viên", icon: <Users className="h-4 w-4" /> },
  { id: "general", name: "Chung", icon: <Clock className="h-4 w-4" /> },
  { id: "support", name: "Hỗ trợ", icon: <Phone className="h-4 w-4" /> },
  { id: "pricing", name: "Giá vé", icon: <MapPin className="h-4 w-4" /> },
  { id: "facilities", name: "Cơ sở vật chất", icon: <MapPin className="h-4 w-4" /> },
];

export default function FAQPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [expandedItems, setExpandedItems] = useState<number[]>([]);

  const filteredFAQs = selectedCategory === "all" 
    ? faqData 
    : faqData.filter(item => item.category === selectedCategory);

  const toggleExpanded = (id: number) => {
    setExpandedItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Enhanced Background Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      {/* Floating Elements */}
      <div className="absolute top-20 right-20 glass-effect rounded-full p-4 text-primary/30 animate-bubble-float">
        <HelpCircle className="h-16 w-16" />
      </div>
      <div className="absolute bottom-32 left-16 glass-effect rounded-full p-3 text-muted-foreground/30 animate-bubble-float animation-delay-300">
        <Ticket className="h-12 w-12" />
      </div>
      <div className="absolute top-1/3 left-10 glass-effect rounded-full p-2 text-primary/25 animate-bubble-pulse animation-delay-500">
        <Phone className="h-10 w-10" />
      </div>

      <div className="container mx-auto px-4 py-8 relative">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="glass-effect hover:glass-effect-strong p-3 rounded-full transition-all duration-300 hover:scale-105 group"
          >
            <ArrowLeft className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </Link>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
              Câu hỏi thường gặp (FAQ)
            </h1>
            <p className="text-muted-foreground mt-2">
              Tìm câu trả lời cho những thắc mắc phổ biến về dịch vụ của chúng tôi
            </p>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                  selectedCategory === category.id
                    ? "bg-primary text-primary-foreground shadow-lg scale-105"
                    : "glass-effect hover:glass-effect-strong text-muted-foreground hover:text-primary"
                }`}
              >
                {category.icon}
                <span className="text-sm font-medium">{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {filteredFAQs.map((faq) => {
            const isExpanded = expandedItems.includes(faq.id);
            return (
              <div
                key={faq.id}
                className="glass-effect hover:glass-effect-strong rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl"
              >
                <button
                  onClick={() => toggleExpanded(faq.id)}
                  className="w-full p-6 text-left flex items-center justify-between hover:bg-primary/5 transition-colors duration-200"
                >
                  <h3 className="text-lg font-semibold text-foreground pr-4">
                    {faq.question}
                  </h3>
                  <div className="flex-shrink-0">
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-primary" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </button>
                
                {isExpanded && (
                  <div className="px-6 pb-6 border-t border-border/50">
                    <div className="pt-4 text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Contact Section */}
        <div className="mt-16 text-center">
          <div className="glass-effect rounded-2xl p-8 max-w-2xl mx-auto">
            <HelpCircle className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-4">
              Không tìm thấy câu trả lời?
            </h2>
            <p className="text-muted-foreground mb-6">
              Đội ngũ hỗ trợ khách hàng của chúng tôi luôn sẵn sàng giúp đỡ bạn
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-full font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg"
              >
                <Phone className="h-4 w-4" />
                Liên hệ hỗ trợ
              </Link>
              <a
                href="mailto:support@tixcine.com"
                className="inline-flex items-center justify-center gap-2 glass-effect hover:glass-effect-strong text-foreground px-6 py-3 rounded-full font-medium transition-all duration-300 hover:scale-105"
              >
                <Phone className="h-4 w-4" />
                Gửi email
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}