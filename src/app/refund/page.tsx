"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  Clock,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Mail,
} from "lucide-react";

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Enhanced Background Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      {/* Floating Elements */}
      <div className="absolute top-20 right-20 glass-effect rounded-full p-4 text-primary/30 animate-bubble-float">
        <CreditCard className="h-16 w-16" />
      </div>
      <div className="absolute bottom-32 left-16 glass-effect rounded-full p-3 text-muted-foreground/30 animate-bubble-float animation-delay-300">
        <DollarSign className="h-12 w-12" />
      </div>
      <div className="absolute top-1/3 left-10 glass-effect rounded-full p-2 text-primary/25 animate-bubble-pulse animation-delay-500">
        <RefreshCw className="h-10 w-10" />
      </div>

      <div className="container mx-auto px-4 py-8 relative">
        {/* Back Button */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-4 py-2 rounded-full transition-all duration-300 hover:shadow-lg group"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 glass-effect-ultra rounded-full mb-6 border border-primary/30 animate-bubble-pulse shadow-xl">
              <RefreshCw className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Refund Policy
            </h1>
            <p className="text-lg text-muted-foreground">
              Understanding our refund and cancellation policies for movie
              tickets.
            </p>
            <div className="inline-flex items-center glass-effect px-4 py-2 rounded-full mt-4 border border-primary/20">
              <span className="text-sm text-muted-foreground">
                Last Updated: May 26, 2025
              </span>
            </div>
          </div>

          {/* Policy Content */}
          <div className="glass-effect-ultra border border-primary/20 rounded-2xl shadow-2xl shadow-primary/10 p-8 md:p-12 animate-fade-in-up animation-delay-200">
            <div className="prose prose-lg max-w-none">
              {/* Introduction */}
              <div className="mb-8">
                <p className="text-muted-foreground leading-relaxed">
                  At <strong className="text-primary">TixCiné</strong>, we
                  understand that plans can change. This Refund Policy outlines
                  the terms and conditions for ticket cancellations, refunds,
                  and exchanges to ensure transparency and fairness for all our
                  customers.
                </p>
              </div>

              {/* Section 1: General Refund Policy */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <CheckCircle className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    1. General Refund Policy
                  </h2>
                </div>
                <div className="space-y-4">
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      1.1 Eligible Refunds
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>
                        Tickets cancelled at least 2 hours before showtime
                      </li>
                      <li>Show cancellations by the cinema or distributor</li>
                      <li>Technical issues preventing movie screening</li>
                      <li>Duplicate bookings made by system error</li>
                    </ul>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      1.2 Non-Refundable Situations
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>
                        Tickets cancelled less than 2 hours before showtime
                      </li>
                      <li>No-shows or late arrivals</li>
                      <li>Personal emergencies or change of plans</li>
                      <li>Dissatisfaction with movie content</li>
                      <li>Weather-related travel issues</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 2: Cancellation Timeline */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    2. Cancellation Timeline
                  </h2>
                </div>
                <div className="space-y-4">
                  <div className="glass-effect p-4 rounded-xl border border-green-200 bg-green-50/50">
                    <h3 className="text-lg font-medium text-green-800 mb-2 flex items-center">
                      <CheckCircle className="h-5 w-5 mr-2" />
                      More than 2 Hours Before Showtime
                    </h3>
                    <ul className="list-disc list-inside text-green-700 space-y-1">
                      <li>Full refund minus processing fee (if applicable)</li>
                      <li>Instant cancellation through website/app</li>
                      <li>Refund processed within 5-7 business days</li>
                    </ul>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-red-200 bg-red-50/50">
                    <h3 className="text-lg font-medium text-red-800 mb-2 flex items-center">
                      <XCircle className="h-5 w-5 mr-2" />
                      Less than 2 Hours Before Showtime
                    </h3>
                    <ul className="list-disc list-inside text-red-700 space-y-1">
                      <li>No refund available</li>
                      <li>Tickets become non-transferable</li>
                      <li>No exchanges permitted</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 3: Refund Process */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <RefreshCw className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    3. How to Request a Refund
                  </h2>
                </div>
                <div className="space-y-4">
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      3.1 Online Cancellation
                    </h3>
                    <ol className="list-decimal list-inside text-muted-foreground space-y-2">
                      <li>Log into your TixCiné account</li>
                      <li>Navigate to "My Bookings" section</li>
                      <li>Select the booking you wish to cancel</li>
                      <li>Click "Cancel Booking" button</li>
                      <li>Confirm cancellation and reason</li>
                      <li>Receive confirmation email with refund details</li>
                    </ol>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      3.2 Customer Support
                    </h3>
                    <p className="text-muted-foreground mb-2">
                      If you're unable to cancel online, contact our support
                      team:
                    </p>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>Email: support@tixcine.com</li>
                      <li>Phone: 1-800-TIX-CINE (available 24/7)</li>
                      <li>Live chat on website (9 AM - 11 PM daily)</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 4: Processing Fees */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <DollarSign className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    4. Processing Fees
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-2">
                        Standard Tickets
                      </h3>
                      <ul className="list-disc list-inside text-muted-foreground space-y-1">
                        <li>Cancellation fee: $2.50 per ticket</li>
                        <li>Processing time: 5-7 business days</li>
                        <li>Refund method: Original payment method</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-2">
                        Premium/IMAX Tickets
                      </h3>
                      <ul className="list-disc list-inside text-muted-foreground space-y-1">
                        <li>Cancellation fee: $5.00 per ticket</li>
                        <li>Processing time: 7-10 business days</li>
                        <li>Refund method: Original payment method</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 5: Special Circumstances */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <AlertTriangle className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    5. Special Circumstances
                  </h2>
                </div>
                <div className="space-y-4">
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      5.1 Cinema-Initiated Cancellations
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>Full refund including all fees</li>
                      <li>Automatic processing within 24 hours</li>
                      <li>Optional voucher for future use with bonus credit</li>
                      <li>Email notification with rebooking options</li>
                    </ul>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      5.2 Technical Issues
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>Projection or sound system failures</li>
                      <li>Power outages during screening</li>
                      <li>Emergency evacuations</li>
                      <li>Full refund or complimentary replacement tickets</li>
                    </ul>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      5.3 Group Bookings
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>Bookings of 10+ tickets may have different terms</li>
                      <li>Partial cancellations allowed with notice</li>
                      <li>Contact group sales for specific policies</li>
                      <li>Custom refund terms may apply</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 6: Exchanges */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <RefreshCw className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    6. Ticket Exchanges
                  </h2>
                </div>
                <div className="space-y-4">
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      6.1 Exchange Policy
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>
                        Exchanges allowed up to 2 hours before original showtime
                      </li>
                      <li>Subject to availability for new showtime</li>
                      <li>Price difference applies for premium upgrades</li>
                      <li>One exchange per ticket maximum</li>
                    </ul>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      6.2 Exchange Fees
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>Same movie, different time: $1.50 per ticket</li>
                      <li>Different movie, same price: $2.50 per ticket</li>
                      <li>Different movie, price difference applies</li>
                      <li>No fee for downgrades (difference refunded)</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 7: Payment Methods & Refund Timeline */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    7. Refund Processing Times
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-3">
                        Payment Method
                      </h3>
                      <ul className="space-y-2 text-muted-foreground">
                        <li className="flex justify-between">
                          <span>Credit/Debit Cards:</span>
                          <span className="font-medium">5-7 business days</span>
                        </li>
                        <li className="flex justify-between">
                          <span>PayPal:</span>
                          <span className="font-medium">3-5 business days</span>
                        </li>
                        <li className="flex justify-between">
                          <span>Digital Wallets:</span>
                          <span className="font-medium">1-3 business days</span>
                        </li>
                        <li className="flex justify-between">
                          <span>Bank Transfer:</span>
                          <span className="font-medium">
                            7-10 business days
                          </span>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-foreground mb-3">
                        Important Notes
                      </h3>
                      <ul className="list-disc list-inside text-muted-foreground space-y-1">
                        <li>Refunds appear as credit on your statement</li>
                        <li>Bank processing times may vary</li>
                        <li>Weekends and holidays may delay processing</li>
                        <li>
                          Email confirmation sent when refund is processed
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 8: Dispute Resolution */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <AlertTriangle className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    8. Dispute Resolution
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <p className="text-muted-foreground mb-3">
                    If you disagree with a refund decision or experience issues
                    with the refund process:
                  </p>
                  <ol className="list-decimal list-inside text-muted-foreground space-y-2">
                    <li>
                      Contact our customer support team with your booking
                      reference
                    </li>
                    <li>Provide detailed explanation of your concern</li>
                    <li>We will review your case within 48 hours</li>
                    <li>A supervisor will contact you with a resolution</li>
                    <li>Escalation to management available if needed</li>
                  </ol>
                </div>
              </section>

              {/* Section 9: Contact Information */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    9. Contact Information
                  </h2>
                </div>
                <div className="glass-effect p-6 rounded-xl border border-primary/10">
                  <h3 className="font-semibold text-foreground mb-3 text-center">
                    TixCiné Customer Support
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="inline-flex items-center glass-effect px-4 py-2 rounded-full border border-primary/20 mb-2">
                        <Mail className="h-4 w-4 text-primary mr-2" />
                        <span className="text-muted-foreground">Email: </span>
                        <a
                          href="mailto:support@tixcine.com"
                          className="text-primary hover:text-primary/80 ml-1"
                        >
                          support@tixcine.com
                        </a>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="inline-flex items-center glass-effect px-4 py-2 rounded-full border border-primary/20">
                        <span className="text-muted-foreground">Phone: </span>
                        <span className="text-primary ml-1">1234-567-8900</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-center mt-4">
                    For refund inquiries and assistance, please contact us using
                    the information above. Have your booking reference number
                    ready for faster service.
                  </p>
                </div>
              </section>

              {/* Important Notice */}
              <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-xl">
                <p className="text-green-800 text-sm">
                  <strong>Important:</strong> This refund policy is subject to
                  change without notice. Any modifications will be posted on our
                  website and will apply to future bookings. Special promotional
                  offers may have different refund terms as specified at the
                  time of purchase.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
