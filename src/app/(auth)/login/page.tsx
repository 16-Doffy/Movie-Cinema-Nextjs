"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const handleLogin = async (data: { email: string; password: string }) => {
    setIsLoading(true);
    try {
      // In a real app, this would make an API call to authenticate
      console.log("Login data:", data);
      // Mock successful login
      setTimeout(() => {
        router.push("/");
      }, 1000);
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto">
      <div className="text-center mb-8">
        <Image
          src="/cinema-logo.svg" 
          alt="Cinema Logo"
          width={80}
          height={80}
          className="mx-auto mb-4"
          priority
        />
        <h1 className="text-2xl font-bold">Log in to TixCiné</h1>
        <p className="text-muted-foreground mt-2">
          Enter your credentials to access your account
        </p>
      </div>

      <AuthForm 
        type="login"
        onSubmit={handleLogin}
        isLoading={isLoading}
      />

      <p className="text-center mt-6 text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link 
          href="/register" 
          className="text-primary font-medium hover:underline"
        >
          Register
        </Link>
      </p>
    </div>
  );
}
