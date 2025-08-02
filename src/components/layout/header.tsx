"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { useAuth } from "react-oidc-context";
import UserMenu from "./login";
import Searchdialog from "../features/search/MovieCard/Searchdialog";
import { ClientOnly } from "@/components/common/ClientOnly";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const auth = useAuth();

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;

    const handleScroll = () => setIsScrolled(window.scrollY > 10);

    // Set initial state
    handleScroll();

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        " top-0 z-50 w-full transition-all duration-500 bg-gradient-to-br from-primary/8 via-background/95 to-primary/8 relative backdrop-blur-xl",
        isScrolled
          ? "glass-effect-ultra shadow-2xl border-b border-primary/20 backdrop-blur-2xl"
          : "glass-effect-strong shadow-lg border-b border-border/30"
      )}
    >
      <div className="container px-6 mx-auto relative">
        <div className="flex h-24 items-center relative">
          {/* Logo */}
          <div className="flex items-center">
            <Link
              href="/"
              className="group flex items-center space-x-3 transition-all duration-300"
            >
              <div className="relative">
                <Image
                  src="/Logo.png"
                  alt="TixCiné"
                  width={140}
                  height={40}
                  className="object-contain transition-transform duration-300 group-hover:scale-105"
                  style={{ width: "auto", height: "auto" }}
                />
              </div>
            </Link>
          </div>

          {/* Desktop Nav - Centered */}
          <nav className="hidden md:flex items-center space-x-2 absolute left-1/2 transform -translate-x-1/2">
            <NavItem href="/" label="Home" />
            <NavItem href="/search" label="Movies" />
            <NavItem href="/actorwiki" label="Actors" />
            <NavItem href="/promotion" label="Promotion" />
            <NavItem href="/about" label="About" />
          </nav>

          {/* Right actions */}
          <div className="ml-auto">
            <ClientOnly
              fallback={
                <div className="hidden sm:flex items-center space-x-5">
                  <div className="w-32 h-10 bg-gray-700/50 rounded animate-pulse"></div>
                  <div className="w-32 h-10 bg-gray-700/50 rounded animate-pulse"></div>
                </div>
              }
            >
              <div
                className="hidden sm:flex items-center space-x-5"
                suppressHydrationWarning
              >
                <Searchdialog />
                <UserMenu />
              </div>
            </ClientOnly>

            {/* Mobile toggle menu button */}
            <button
              className="md:hidden focus:outline-none"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
            >
              <svg
                className="w-7 h-7 text-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-primary/30 glass-effect-ultra backdrop-blur-2xl animate-fade-in shadow-2xl shadow-primary/10 bg-director-pattern relative overflow-hidden">
          <div className="container px-6 py-8 flex flex-col space-y-3 relative">
            <MobileNavItem
              href="/"
              label="Home"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <MobileNavItem
              href="/search"
              label="Movies"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <MobileNavItem
              href="/actorwiki"
              label="Actors"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <MobileNavItem
              href="/promotions"
              label="Promotions"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <MobileNavItem
              href="/about"
              label="About"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            
            {/* Mobile Search and User Menu */}
            <div className="pt-4 border-t border-primary/30 space-y-3">
              <div className="flex justify-center">
                <Searchdialog />
              </div>
              <div className="flex justify-center">
                <UserMenu />
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

// Desktop Nav Item
function NavItem({
  href,
  label,
  className,
  isDropdown,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  isDropdown?: boolean;
  children?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef < NodeJS.Timeout | null > (null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 150);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {isDropdown ? (
        <button
          className={cn(
            "flex items-center px-4 py-3 text-sm font-medium rounded-xl hover:bg-primary/15 hover:text-primary transition-all duration-300 text-foreground relative group overflow-hidden",
            className
          )}
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <span className="relative z-10">{label}</span>
          <ChevronDown
            className={cn(
              "ml-2 h-4 w-4 relative z-10 transition-transform duration-300 group-hover:scale-110",
              isOpen && "rotate-180"
            )}
          />
        </button>
      ) : (
        <Link
          href={href}
          className={cn(
            "px-4 py-3 text-sm font-medium rounded-xl hover:bg-primary/15 hover:text-primary transition-all duration-300 text-foreground relative group overflow-hidden block",
            className
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <span className="relative z-10">{label}</span>
        </Link>
      )}

      {isDropdown && isOpen && (
        <div className="absolute top-full left-0 mt-2 z-[9999]">{children}</div>
      )}
    </div>
  );
}

// Mobile Nav Item
function MobileNavItem({
  href,
  label,
  onClick,
}: {
  href: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="px-5 py-4 rounded-2xl glass-effect-strong border border-primary/30 hover:glass-effect-ultra hover:text-primary hover:border-primary/50 transition-all duration-300 text-foreground font-medium hover:shadow-xl hover:shadow-primary/20 group relative overflow-hidden hover:scale-[1.02]"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <span className="relative z-10">{label}</span>
    </Link>
  );
}
