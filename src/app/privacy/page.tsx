"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Shield,
  Eye,
  Lock,
  Database,
  Users,
  Globe,
  Mail,
} from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Enhanced Background Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      {/* Floating Elements */}
      <div className="absolute top-20 right-20 glass-effect rounded-full p-4 text-primary/30 animate-bubble-float">
        <Shield className="h-16 w-16" />
      </div>
      <div className="absolute bottom-32 left-16 glass-effect rounded-full p-3 text-muted-foreground/30 animate-bubble-float animation-delay-300">
        <Lock className="h-12 w-12" />
      </div>
      <div className="absolute top-1/3 left-10 glass-effect rounded-full p-2 text-primary/25 animate-bubble-pulse animation-delay-500">
        <Eye className="h-10 w-10" />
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
              <Shield className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Privacy Policy
            </h1>
            <p className="text-lg text-muted-foreground">
              Your privacy is important to us. Learn how we protect your data.
            </p>
            <div className="inline-flex items-center glass-effect px-4 py-2 rounded-full mt-4 border border-primary/20">
              <span className="text-sm text-muted-foreground">
                Effective Date: May 26, 2025
              </span>
            </div>
          </div>

          {/* Privacy Content */}
          <div className="glass-effect-ultra border border-primary/20 rounded-2xl shadow-2xl shadow-primary/10 p-8 md:p-12 animate-fade-in-up animation-delay-200">
            <div className="prose prose-lg max-w-none">
              {/* Introduction */}
              <div className="mb-8">
                <p className="text-muted-foreground leading-relaxed">
                  Welcome to{" "}
                  <strong className="text-primary">TixCinéStar</strong>. We
                  value your trust and are committed to protecting your personal
                  information. This Privacy Policy explains how we collect, use,
                  store, and protect your data when you use our website and
                  services.
                </p>
              </div>

              {/* Section 1: Data We Collect */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Database className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    1. Data We Collect
                  </h2>
                </div>
                <p className="text-muted-foreground mb-4">
                  When you use TixCinéStar, we may collect the following types
                  of information:
                </p>

                <div className="space-y-6">
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      1.1 Account Information
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>Full name</li>
                      <li>Email address</li>
                      <li>Phone number</li>
                      <li>Date of birth</li>
                      <li>Gender</li>
                      <li>Address</li>
                      <li>Identity card number</li>
                      <li>Password (encrypted)</li>
                    </ul>
                  </div>

                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      1.2 Payment Information
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>
                        Credit/debit card details (processed securely via
                        third-party payment gateways)
                      </li>
                      <li>Billing address</li>
                      <li>Transaction history</li>
                    </ul>
                  </div>

                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      1.3 Device & Technical Data
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>IP address</li>
                      <li>Browser type and version</li>
                      <li>Operating system</li>
                      <li>Device type</li>
                      <li>Usage patterns and preferences</li>
                    </ul>
                  </div>

                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      1.4 Cookies & Tracking Technologies
                    </h3>
                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                      <li>Session cookies for login and navigation</li>
                      <li>Analytics cookies for improving user experience</li>
                      <li>Preference cookies for saving your settings</li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 2: How We Use Your Data */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Globe className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    2. How We Use Your Data
                  </h2>
                </div>
                <p className="text-muted-foreground mb-4">
                  We use the data we collect for the following purposes:
                </p>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <ul className="list-disc list-inside text-muted-foreground space-y-2">
                    <li>To create and manage your user account</li>
                    <li>To process ticket bookings and payments securely</li>
                    <li>
                      To send booking confirmations and customer support
                      communications
                    </li>
                    <li>To personalize your experience on our platform</li>
                    <li>
                      To analyze website performance and improve our services
                    </li>
                    <li>
                      To send marketing communications (with your consent)
                    </li>
                    <li>To comply with legal obligations</li>
                  </ul>
                </div>
              </section>

              {/* Section 3: Data Storage & Security */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Lock className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    3. Data Storage & Security
                  </h2>
                </div>
                <p className="text-muted-foreground mb-4">
                  We take appropriate technical and organizational measures to
                  protect your data, including:
                </p>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <ul className="list-disc list-inside text-muted-foreground space-y-2">
                    <li>SSL encryption for all data transmission</li>
                    <li>
                      Passwords stored using industry-standard hashing
                      algorithms
                    </li>
                    <li>Secure servers and restricted access controls</li>
                    <li>Regular security audits and updates</li>
                    <li>Data backup and recovery procedures</li>
                  </ul>
                </div>
              </section>

              {/* Section 4: Who Has Access */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    4. Who Has Access to Your Data
                  </h2>
                </div>
                <p className="text-muted-foreground mb-4">
                  Your data may be accessed by the following parties:
                </p>
                <div className="space-y-4">
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="font-medium text-foreground mb-2">
                      Internal Staff
                    </h3>
                    <p className="text-muted-foreground">
                      Only authorized employees who require access to perform
                      their duties
                    </p>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="font-medium text-foreground mb-2">
                      Payment Partners
                    </h3>
                    <p className="text-muted-foreground">
                      Trusted third-party payment providers (e.g., banks,
                      payment gateways) who process your payment securely
                    </p>
                  </div>
                  <div className="glass-effect p-4 rounded-xl border border-primary/10">
                    <h3 className="font-medium text-foreground mb-2">
                      Legal Authorities
                    </h3>
                    <p className="text-muted-foreground">
                      When required by law or legal process
                    </p>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                  <p className="text-green-800 font-medium">
                    <strong>
                      We do not sell or rent your personal information to third
                      parties.
                    </strong>
                  </p>
                </div>
              </section>

              {/* Section 5: Your Rights */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    5. Your Rights
                  </h2>
                </div>
                <p className="text-muted-foreground mb-4">
                  You have full control over your personal data. You can:
                </p>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <ul className="list-disc list-inside text-muted-foreground space-y-2">
                    <li>View the data we store about you</li>
                    <li>Edit or update your personal details</li>
                    <li>Request deletion of your account and data</li>
                    <li>
                      Withdraw consent for marketing communications at any time
                    </li>
                    <li>Export your data in a portable format</li>
                  </ul>
                </div>
                <p className="text-muted-foreground mt-4">
                  To exercise these rights, please contact us at the email
                  address below.
                </p>
              </section>

              {/* Section 6: Cookies */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Eye className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    6. Cookies & Tracking Tools
                  </h2>
                </div>
                <p className="text-muted-foreground mb-4">
                  We use cookies and similar tracking technologies to:
                </p>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <ul className="list-disc list-inside text-muted-foreground space-y-2">
                    <li>Keep you logged in across pages</li>
                    <li>Remember your booking preferences</li>
                    <li>
                      Analyze how users interact with our site (using tools like
                      Google Analytics)
                    </li>
                    <li>Provide personalized content and advertisements</li>
                  </ul>
                </div>
                <p className="text-muted-foreground mt-4">
                  You can manage or disable cookies via your browser settings.
                  Please note, disabling cookies may limit some functionality of
                  the site.
                </p>
              </section>

              {/* Section 7: Data Retention */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Database className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    7. Data Retention
                  </h2>
                </div>
                <p className="text-muted-foreground mb-4">
                  We retain your data only for as long as necessary:
                </p>
                <div className="glass-effect p-4 rounded-xl border border-primary/10">
                  <ul className="list-disc list-inside text-muted-foreground space-y-2">
                    <li>
                      Account data is kept as long as your account is active
                    </li>
                    <li>
                      Booking history is retained for up to 5 years for service
                      and legal compliance
                    </li>
                    <li>
                      Payment data is stored by our payment partners in
                      accordance with applicable laws
                    </li>
                    <li>Analytics data is anonymized after 2 years</li>
                  </ul>
                </div>
                <p className="text-muted-foreground mt-4">
                  When data is no longer required, it will be securely deleted.
                </p>
              </section>

              {/* Section 8: Contact Us */}
              <section className="mb-8">
                <div className="flex items-center mb-4">
                  <div className="glass-effect rounded-full p-2 mr-3 border border-primary/20">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    8. Contact Us
                  </h2>
                </div>
                <p className="text-muted-foreground mb-4">
                  If you have any questions, concerns, or complaints regarding
                  your privacy, please contact:
                </p>
                <div className="glass-effect p-6 rounded-xl border border-primary/10">
                  <h3 className="font-semibold text-foreground mb-3 text-center">
                    TixCinéStar Privacy Office
                  </h3>
                  <div className="text-center">
                    <div className="inline-flex items-center glass-effect px-4 py-2 rounded-full border border-primary/20 mb-2">
                      <Mail className="h-4 w-4 text-primary mr-2" />
                      <span className="text-muted-foreground">Email: </span>
                      <a
                        href="mailto:privacy@tixcinestar.com"
                        className="text-primary hover:text-primary/80 ml-1"
                      >
                        support@tixcine.com
                      </a>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-center mt-4">
                    We will respond to all inquiries within a reasonable
                    timeframe.
                  </p>
                </div>
              </section>

              {/* Updates Notice */}
              <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-xl">
                <p className="text-green-800 text-sm">
                  <strong>Policy Updates:</strong> We may update this Privacy
                  Policy from time to time. Any changes will be posted on this
                  page with an updated effective date. We encourage you to
                  review this policy periodically.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
