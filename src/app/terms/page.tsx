"use client";

import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Scale,
  AlertTriangle,
  CreditCard,
  UserCheck,
  Shield,
  Mail,
} from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Enhanced Background Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      {/* Floating Elements */}
      <div className="absolute top-20 right-20 glass-effect rounded-full p-4 text-primary/30 animate-bubble-float">
        <Scale className="h-16 w-16" />
      </div>
      <div className="absolute bottom-32 left-16 glass-effect rounded-full p-3 text-muted-foreground/30 animate-bubble-float animation-delay-300">
        <FileText className="h-12 w-12" />
      </div>
      <div className="absolute top-1/3 left-10 glass-effect rounded-full p-2 text-primary/25 animate-bubble-pulse animation-delay-500">
        <AlertTriangle className="h-10 w-10" />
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
              <Scale className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Terms of Service
            </h1>
            <p className="text-lg text-muted-foreground">
              Please read these terms carefully before using our services.
            </p>
            <div className="inline-flex items-center glass-effect px-4 py-2 rounded-full mt-4 border border-primary/20">
              <span className="text-sm text-muted-foreground">
                Last Updated: May 26, 2025
              </span>
            </div>
          </div>

          {/* Terms Content */}
          <div className="glass-effect-ultra border border-primary/20 rounded-2xl shadow-2xl shadow-primary/10 p-8 md:p-12 animate-fade-in-up animation-delay-200">
            <div className="prose prose-lg max-w-none">
              {/* Introduction */}
              <div className="mb-8">
                <p className="text-muted-foreground leading-relaxed">
                  Welcome to <strong className="text-primary">TixCiné</strong>.
                  These Terms of Service ("Terms") govern your use of our
                  website, mobile application, and services. By accessing or
                  using our platform, you agree to be bound by these Terms.
                </p>
              </div>

              {/* Section 1: Acceptance of Terms */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <UserCheck className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    1. Acceptance of Terms
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <p className="text-muted-foreground mb-3">
                    By creating an account, making a purchase, or using any part
                    of our service, you acknowledge that you have read,
                    understood, and agree to these Terms and our Privacy Policy.
                  </p>
                  <p className="text-muted-foreground">
                    If you do not agree with any part of these terms, you must
                    discontinue use of our services immediately.
                  </p>
                </div>
              </section>

              {/* Section 2: Account Registration */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <UserCheck className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    2. Account Registration
                  </h2>
                </div>
                <div className="space-y-4">
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      2.1 Account Requirements
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>
                        You must be at least 13 years old to create an account
                      </li>
                      <li>
                        You must provide accurate and complete information
                      </li>
                      <li>
                        You are responsible for maintaining the security of your
                        account
                      </li>
                      <li>One person may only maintain one active account</li>
                    </ul>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      2.2 Account Security
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>
                        You are responsible for all activities under your
                        account
                      </li>
                      <li>
                        You must notify us immediately of any unauthorized
                        access
                      </li>
                      <li>
                        We reserve the right to suspend accounts for suspicious
                        activity
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 3: Ticket Booking & Purchases */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    3. Ticket Booking & Purchases
                  </h2>
                </div>
                <div className="space-y-4">
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      3.1 Booking Process
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>
                        All ticket sales are final once payment is processed
                      </li>
                      <li>
                        Seat selection is on a first-come, first-served basis
                      </li>
                      <li>
                        Booking confirmation will be sent to your registered
                        email
                      </li>
                      <li>
                        You must present valid ID and booking confirmation at
                        the cinema
                      </li>
                    </ul>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      3.2 Pricing & Payment
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>
                        All prices are displayed in local currency and include
                        applicable taxes
                      </li>
                      <li>
                        We accept major credit cards and approved payment
                        methods
                      </li>
                      <li>Additional fees may apply for premium services</li>
                      <li>Prices are subject to change without notice</li>
                    </ul>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      3.3 Cancellation Policy
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>
                        Tickets can be cancelled up to 2 hours before showtime
                      </li>
                      <li>Cancellation fees may apply as per cinema policy</li>
                      <li>
                        Refunds will be processed within 5-7 business days
                      </li>
                      <li>No refunds for no-shows or late arrivals</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 4: User Conduct */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <AlertTriangle className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    4. User Conduct
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <p className="text-muted-foreground mb-3">
                    You agree not to:
                  </p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1">
                    <li>
                      Use our service for any illegal or unauthorized purpose
                    </li>
                    <li>Attempt to gain unauthorized access to our systems</li>
                    <li>Share your account credentials with others</li>
                    <li>Use automated systems to purchase tickets (bots)</li>
                    <li>Resell tickets at inflated prices</li>
                    <li>Submit false or misleading information</li>
                    <li>
                      Interfere with the proper functioning of our website
                    </li>
                  </ul>
                </div>
              </section>

              {/* Section 5: Cinema Policies */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    5. Cinema Policies
                  </h2>
                </div>
                <div className="space-y-4">
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      5.1 Entry Requirements
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>Valid ticket and photo ID required for entry</li>
                      <li>Age restrictions apply to certain movies</li>
                      <li>
                        Late entry may be restricted for certain screenings
                      </li>
                      <li>Outside food and beverages are not permitted</li>
                    </ul>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      5.2 Behavior Guidelines
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>Mobile phones must be silenced during screenings</li>
                      <li>
                        Disruptive behavior may result in removal without refund
                      </li>
                      <li>Photography and recording are strictly prohibited</li>
                      <li>Please be considerate of other guests</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 6: Intellectual Property */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    6. Intellectual Property
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <p className="text-muted-foreground mb-3">
                    All content on our platform, including but not limited to
                    text, graphics, logos, images, and software, is the property
                    of TixCinéStar or its licensors and is protected by
                    copyright and other intellectual property laws.
                  </p>
                  <p className="text-muted-foreground">
                    You may not reproduce, distribute, modify, or create
                    derivative works of our content without explicit written
                    permission.
                  </p>
                </div>
              </section>

              {/* Section 7: Limitation of Liability */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Scale className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    7. Limitation of Liability
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <p className="text-muted-foreground mb-3">
                    TixCinéStar shall not be liable for any indirect,
                    incidental, special, consequential, or punitive damages,
                    including but not limited to loss of profits, data, or use,
                    arising from your use of our services.
                  </p>
                  <p className="text-muted-foreground">
                    Our total liability for any claims shall not exceed the
                    amount you paid for the specific service that gave rise to
                    the claim.
                  </p>
                </div>
              </section>

              {/* Section 8: Service Availability */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <AlertTriangle className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    8. Service Availability
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <ul className="list-disc list-inside text-muted-foreground space-y-2">
                    <li>
                      We strive to maintain 99.9% uptime but cannot guarantee
                      uninterrupted service
                    </li>
                    <li>
                      We reserve the right to modify or discontinue services
                      with reasonable notice
                    </li>
                    <li>
                      Scheduled maintenance will be announced in advance when
                      possible
                    </li>
                    <li>
                      We are not responsible for delays or cancellations due to
                      circumstances beyond our control
                    </li>
                  </ul>
                </div>
              </section>

              {/* Section 9: Privacy */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    9. Privacy
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <p className="text-muted-foreground">
                    Your privacy is important to us. Please review our{" "}
                    <Link
                      href="/privacy"
                      className="text-primary hover:text-primary/80 underline"
                    >
                      Privacy Policy
                    </Link>{" "}
                    to understand how we collect, use, and protect your
                    information.
                  </p>
                </div>
              </section>

              {/* Section 10: Termination */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <AlertTriangle className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    10. Termination
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <p className="text-muted-foreground mb-3">
                    We may terminate or suspend your account immediately,
                    without prior notice, if you breach these Terms or engage in
                    conduct that we deem harmful to our platform or other users.
                  </p>
                  <p className="text-muted-foreground">
                    You may terminate your account at any time by contacting our
                    support team. Upon termination, your right to use our
                    services will cease immediately.
                  </p>
                </div>
              </section>

              {/* Section 11: Changes to Terms */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    11. Changes to Terms
                  </h2>
                </div>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <p className="text-muted-foreground mb-3">
                    We reserve the right to modify these Terms at any time. We
                    will notify users of material changes via email or prominent
                    notice on our website.
                  </p>
                  <p className="text-muted-foreground">
                    Your continued use of our services after changes become
                    effective constitutes acceptance of the new Terms.
                  </p>
                </div>
              </section>

              {/* Section 12: Contact Information */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    12. Contact Information
                  </h2>
                </div>
                <div className="glass-effect p-6 rounded-xl border border-primary/10">
                  <h3 className="font-semibold text-foreground mb-3 text-center">
                    TixCiné Legal Department
                  </h3>
                  <div className="text-center">
                    <div className="inline-flex items-center glass-effect px-4 py-2 rounded-full border border-primary/20 mb-2">
                      <Mail className="h-4 w-4 text-primary mr-2" />
                      <span className="text-muted-foreground">Email: </span>
                      <a
                        href="mailto:legal@tixcinestar.com"
                        className="text-primary hover:text-primary/80 ml-1"
                      >
                        support@tixcine.com
                      </a>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-center mt-4">
                    For questions about these Terms of Service, please contact
                    us using the information above.
                  </p>
                </div>
              </section>

              {/* Governing Law */}
              <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-xl">
                <p className="text-green-800 text-sm">
                  <strong>Governing Law:</strong> These Terms shall be governed
                  by and construed in accordance with the laws of [Your
                  Jurisdiction]. Any disputes arising from these Terms shall be
                  subject to the exclusive jurisdiction of the courts in [Your
                  Jurisdiction].
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
