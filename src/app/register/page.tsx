"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  Calendar,
  Film,
  Sparkles,
  Star,
  ArrowLeft,
  Github,
  Chrome,
  Check,
  MapPin,
  CreditCard,
} from "lucide-react";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    USERNAME: "",
    FULL_NAME: "",
    EMAIL: "",
    PHONE_NUMBER: "",
    DATE_OF_BIRTH: "",
    PASSWORD: "",
    CONFIRM_PASSWORD: "",
    GENDER: 0,
    ADDRESS: "",
    IDENTITY_CARD: "",
    IMAGE: "", // Will remain empty
    ROLE_ID: 1, // Hidden field, default to Customer
  });
  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptMarketing, setAcceptMarketing] = useState(false);

  const handleInputChange =
    (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value =
        field === "GENDER" ? parseInt(e.target.value) : e.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) {
      alert("Please accept the terms and conditions");
      return;
    }
    
    if (formData.PASSWORD !== formData.CONFIRM_PASSWORD) {
      alert("Passwords do not match");
      return;
    }

    setIsLoading(true);

    // Format data for API (exclude CONFIRM_PASSWORD)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { CONFIRM_PASSWORD: _confirmPassword, ...apiData } = formData;
    const finalApiData = {
      ...apiData,
      DATE_OF_BIRTH: new Date(formData.DATE_OF_BIRTH).toISOString(),
    };

    // Simulate registration process
    setTimeout(() => {
      setIsLoading(false);
      // Handle registration logic here
      console.log("Registration attempt:", finalApiData);
    }, 2000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Enhanced Background Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      {/* Floating Elements */}
      <div className="absolute top-20 right-20 glass-effect rounded-full p-4 text-primary/30 animate-bubble-float">
        <Film className="h-16 w-16" />
      </div>
      <div className="absolute bottom-32 left-16 glass-effect rounded-full p-3 text-muted-foreground/30 animate-bubble-float animation-delay-300">
        <Star className="h-12 w-12" />
      </div>
      <div className="absolute top-1/3 left-10 glass-effect rounded-full p-2 text-primary/25 animate-bubble-pulse animation-delay-500">
        <Sparkles className="h-10 w-10" />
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

        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="w-full max-w-lg animate-fade-in">
            {/* Logo Section */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 glass-effect-ultra rounded-full mb-6 border border-primary/30 animate-bubble-pulse shadow-xl">
                <Image
                  src="/Logo.png"
                  alt="TixCiné"
                  width={60}
                  height={18}
                  className="object-contain"
                />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Join TixCiné
              </h1>
              <p className="text-muted-foreground">
                Create your account and start your cinema journey
              </p>
            </div>

            {/* Register Card */}
            <Card className="glass-effect-ultra border border-primary/20 shadow-2xl shadow-primary/10 animate-fade-in-up animation-delay-200">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-2xl text-center text-foreground">
                  Create Account
                </CardTitle>
                <CardDescription className="text-center">
                  Fill in your details to get started
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Social Register Buttons */}
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant="outline"
                    className="glass-effect hover:glass-effect-strong border-primary/30 hover:border-primary/50 hover:bg-primary/10 transition-all duration-300"
                  >
                    <Chrome className="h-4 w-4 mr-2" />
                    Google
                  </Button>
                  <Button
                    variant="outline"
                    className="glass-effect hover:glass-effect-strong border-primary/30 hover:border-primary/50 hover:bg-primary/10 transition-all duration-300"
                  >
                    <Github className="h-4 w-4 mr-2" />
                    GitHub
                  </Button>
                </div>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/50"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      Or register with email
                    </span>
                  </div>
                </div>

                {/* Register Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Username and Full Name */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label
                        htmlFor="username"
                        className="text-sm font-medium text-foreground"
                      >
                        Username
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="username"
                          type="text"
                          placeholder="johndoe123"
                          value={formData.USERNAME}
                          onChange={handleInputChange("USERNAME")}
                          className="pl-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="fullName"
                        className="text-sm font-medium text-foreground"
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="fullName"
                          type="text"
                          placeholder="John Doe"
                          value={formData.FULL_NAME}
                          onChange={handleInputChange("FULL_NAME")}
                          className="pl-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Email Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="email"
                      className="text-sm font-medium text-foreground"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="john.doe@example.com"
                        value={formData.EMAIL}
                        onChange={handleInputChange("EMAIL")}
                        className="pl-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone and Birth Date */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label
                        htmlFor="phone"
                        className="text-sm font-medium text-foreground"
                      >
                        Phone
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+1 (555) 123-4567"
                          value={formData.PHONE_NUMBER}
                          onChange={handleInputChange("PHONE_NUMBER")}
                          className="pl-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="birthDate"
                        className="text-sm font-medium text-foreground"
                      >
                        Birth Date
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
                        <input
                          id="birthDate"
                          type="date"
                          value={formData.DATE_OF_BIRTH}
                          onChange={handleInputChange("DATE_OF_BIRTH")}
                          onClick={(e) => {
                            e.currentTarget.showPicker?.();
                          }}
                          onFocus={(e) => {
                            e.currentTarget.showPicker?.();
                          }}
                          className="flex h-12 w-full rounded-xl border border-input glass-effect hover:glass-effect-strong pl-10 pr-3 py-2 text-sm text-muted-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:glass-effect-strong transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 shadow-sm hover:shadow-md focus:shadow-lg bg-card cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Gender and Identity Card */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label
                        htmlFor="gender"
                        className="text-sm font-medium text-foreground"
                      >
                        Gender
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <select
                          id="gender"
                          value={formData.GENDER}
                          onChange={handleInputChange("GENDER")}
                          className="w-full pl-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300 bg-card border border-input text-foreground"
                          required
                        >
                          <option value={0}>Male</option>
                          <option value={1}>Female</option>
                          <option value={2}>Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="identityCard"
                        className="text-sm font-medium text-foreground"
                      >
                        ID Number
                      </label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="identityCard"
                          type="text"
                          placeholder="123456789"
                          value={formData.IDENTITY_CARD}
                          onChange={handleInputChange("IDENTITY_CARD")}
                          className="pl-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="space-y-2">
                    <label
                      htmlFor="address"
                      className="text-sm font-medium text-foreground"
                    >
                      Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="address"
                        type="text"
                        placeholder="123 Main Street, City, State"
                        value={formData.ADDRESS}
                        onChange={handleInputChange("ADDRESS")}
                        className="pl-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                        required
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="password"
                      className="text-sm font-medium text-foreground"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a strong password"
                        value={formData.PASSWORD}
                        onChange={handleInputChange("PASSWORD")}
                        className="pl-10 pr-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="confirmPassword"
                      className="text-sm font-medium text-foreground"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={formData.CONFIRM_PASSWORD}
                        onChange={handleInputChange("CONFIRM_PASSWORD")}
                        className="pl-10 pr-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Terms and Marketing */}
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="relative">
                        <input
                          id="terms"
                          type="checkbox"
                          checked={acceptTerms}
                          onChange={(e) => setAcceptTerms(e.target.checked)}
                          className="sr-only"
                        />
                        <div
                          onClick={() => setAcceptTerms(!acceptTerms)}
                          className={`w-5 h-5 rounded border-2 cursor-pointer transition-all duration-300 flex items-center justify-center ${
                            acceptTerms
                              ? "bg-primary border-primary shadow-lg shadow-primary/30"
                              : "border-border hover:border-primary/50 glass-effect"
                          }`}
                        >
                          {acceptTerms && (
                            <Check className="h-3 w-3 text-primary-foreground" />
                          )}
                        </div>
                      </div>
                      <label
                        htmlFor="terms"
                        className="text-sm text-muted-foreground leading-5 cursor-pointer"
                      >
                        I agree to the{" "}
                        <Link
                          href="/terms"
                          className="text-primary hover:text-primary/80"
                        >
                          Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link
                          href="/privacy"
                          className="text-primary hover:text-primary/80"
                        >
                          Privacy Policy
                        </Link>
                      </label>
                    </div>

                    <div className="flex items-start space-x-3">
                      <div className="relative">
                        <input
                          id="marketing"
                          type="checkbox"
                          checked={acceptMarketing}
                          onChange={(e) => setAcceptMarketing(e.target.checked)}
                          className="sr-only"
                        />
                        <div
                          onClick={() => setAcceptMarketing(!acceptMarketing)}
                          className={`w-5 h-5 rounded border-2 cursor-pointer transition-all duration-300 flex items-center justify-center ${
                            acceptMarketing
                              ? "bg-primary border-primary shadow-lg shadow-primary/30"
                              : "border-border hover:border-primary/50 glass-effect"
                          }`}
                        >
                          {acceptMarketing && (
                            <Check className="h-3 w-3 text-primary-foreground" />
                          )}
                        </div>
                      </div>
                      <label
                        htmlFor="marketing"
                        className="text-sm text-muted-foreground leading-5 cursor-pointer"
                      >
                        I want to receive marketing emails about new movies,
                        offers, and events
                      </label>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:scale-[1.02] font-medium text-lg"
                    disabled={isLoading || !acceptTerms}
                  >
                    {isLoading ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                        Creating Account...
                      </div>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                </form>

                {/* Sign In Link */}
                <div className="text-center pt-4 border-t border-border/50">
                  <p className="text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      className="text-primary hover:text-primary/80 font-medium transition-colors"
                    >
                      Sign in
                    </Link>
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Additional Benefits */}
            <div className="mt-8 text-center">
              <div className="glass-effect-strong rounded-2xl p-6 border border-primary/20 shadow-lg">
                <h3 className="font-semibold text-foreground mb-3">
                  🎬 Welcome Benefits
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-muted-foreground">
                  <div className="flex flex-col items-center">
                    <div className="text-primary text-lg mb-1">🎟️</div>
                    <span>Free Welcome Ticket</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="text-primary text-lg mb-1">⭐</div>
                    <span>Loyalty Points</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="text-primary text-lg mb-1">🍿</div>
                    <span>Exclusive Offers</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
 