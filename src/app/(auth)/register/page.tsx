"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AuthForm } from "@/components/auth/auth-form";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const handleRegister = async (data: { name: string; email: string; password: string }) => {
    setIsLoading(true);
    try {
      // In a real app, this would make an API call to register
      console.log("Register data:", data);
      // Mock successful registration
      setTimeout(() => {
        router.push("/login");
      }, 1000);
    } catch (error) {
      console.error("Registration failed:", error);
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
        <h1 className="text-2xl font-bold">Create an account</h1>
        <p className="text-muted-foreground mt-2">
          Sign up to start booking your favorite movies
        </p>
      </div>

      <AuthForm 
        type="register"
        onSubmit={handleRegister}
        isLoading={isLoading}
      />

      <p className="text-center mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link 
          href="/login" 
          className="text-primary font-medium hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
