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
    question: "How do I book movie tickets?",
    answer: "You can book tickets online through our website by selecting the movie, showtime, seats, and making payment. You can also book tickets directly at the cinema box office.",
    category: "booking"
  },
  {
    id: 2,
    question: "Can I cancel or change my booked tickets?",
    answer: "You can cancel or change tickets at least 2 hours before showtime. Cancellation fee is 10% of ticket value. Ticket changes may apply price difference if applicable.",
    category: "booking"
  },
  {
    id: 3,
    question: "What payment methods are accepted?",
    answer: "We accept payments via credit/debit cards (Visa, MasterCard), e-wallets (MoMo, ZaloPay, VNPay), and bank transfers.",
    category: "payment"
  },
  {
    id: 4,
    question: "Are there membership benefits?",
    answer: "Yes, we have a membership program with various benefits including ticket discounts, reward points, early booking priority, and many other special promotions.",
    category: "membership"
  },
  {
    id: 5,
    question: "What are the cinema operating hours?",
    answer: "The cinema is open from 9:00 AM to 11:00 PM daily. The first show usually starts at 9:30 AM and the last show ends before 11:00 PM.",
    category: "general"
  },
  {
    id: 6,
    question: "Can I bring outside food into the cinema?",
    answer: "To ensure service quality and hygiene, we do not allow outside food in the cinema. However, we have a concession stand with reasonably priced snacks and beverages.",
    category: "general"
  },
  {
    id: 7,
    question: "Is parking available?",
    answer: "Yes, the cinema has free parking for customers. The parking area is secured 24/7 with security cameras.",
    category: "general"
  },
  {
    id: 8,
    question: "How do I contact customer service?",
    answer: "You can contact us via hotline: 1900-xxxx, email: support@tixcine.com, or directly at the customer service counter in the cinema.",
    category: "support"
  },
  {
    id: 9,
    question: "Are there student discounts?",
    answer: "Yes, we offer 20% discount for students upon presenting valid student ID. Applicable for shows from Monday to Friday.",
    category: "pricing"
  },
  {
    id: 10,
    question: "Do you have special screening rooms?",
    answer: "Yes, we have VIP rooms with massage chairs, couple rooms, and IMAX theaters with Dolby Atmos sound for the ultimate movie experience.",
    category: "facilities"
  }
];

const categories = [
  { id: "all", name: "All", icon: <HelpCircle className="h-4 w-4" /> },
  { id: "booking", name: "Booking", icon: <Ticket className="h-4 w-4" /> },
  { id: "payment", name: "Payment", icon: <CreditCard className="h-4 w-4" /> },
  { id: "membership", name: "Membership", icon: <Users className="h-4 w-4" /> },
  { id: "general", name: "General", icon: <Clock className="h-4 w-4" /> },
  { id: "support", name: "Support", icon: <Phone className="h-4 w-4" /> },
  { id: "pricing", name: "Pricing", icon: <MapPin className="h-4 w-4" /> },
  { id: "facilities", name: "Facilities", icon: <MapPin className="h-4 w-4" /> },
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
              Frequently Asked Questions (FAQ)
            </h1>
            <p className="text-muted-foreground mt-2">
              Find answers to common questions about our services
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
              Can't find the answer?
            </h2>
            <p className="text-muted-foreground mb-6">
              Our customer support team is always ready to help you
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-full font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg"
              >
                <Phone className="h-4 w-4" />
                Contact Support
              </Link>
              <a
                href="mailto:support@tixcine.com"
                className="inline-flex items-center justify-center gap-2 glass-effect hover:glass-effect-strong text-foreground px-6 py-3 rounded-full font-medium transition-all duration-300 hover:scale-105"
              >
                <Phone className="h-4 w-4" />
                Send Email
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}