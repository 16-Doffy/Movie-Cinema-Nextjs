"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X, Search, ChevronDown } from "lucide-react";
import { useAuth } from "react-oidc-context";
import UserMenu from "./login";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const auth = useAuth();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-500 bg-gradient-to-br from-primary/8 via-background/95 to-primary/8 relative backdrop-blur-xl",
        isScrolled
          ? "glass-effect-ultra shadow-2xl border-b border-primary/20 backdrop-blur-2xl"
          : "glass-effect-strong shadow-lg border-b border-border/30"
      )}
    >
      {/* Enhanced cinema pattern overlay */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-30 animate-bubble-shift" />

      {/* Additional glow effect */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>

      <div className="container px-6 mx-auto relative">
        <div className="flex h-24 items-center justify-between relative">
          {/* Enhanced Logo Section */}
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
                  style={{ width: 'auto', height: 'auto' }}
                />
              </div>
            </Link>
          </div>

          {/* Enhanced Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-2 static">
            <div className="flex items-center space-x-1 static">
              <NavItem href="/" label="Home" />
              <NavItem href="/movies" label="Movies" isDropdown>
                <DropdownMenu>
                  <DropdownItem href="/movies">All Movies</DropdownItem>
                  <DropdownItem href="/movies/now-showing">
                    Now Showing
                  </DropdownItem>
                  <DropdownItem href="/movies/coming-soon">
                    Coming Soon
                  </DropdownItem>
                </DropdownMenu>
              </NavItem>
              <NavItem href="/cinemas" label="Cinemas" />
              <NavItem href="/promotions" label="Promotions" />
              <NavItem href="/about" label="About" />
            </div>
          </nav>

          {/* Enhanced Actions */}
          <div className="flex items-center space-x-4">
            {/* Enhanced Search Button */}
            <button
              className="hidden sm:flex items-center justify-center h-12 w-12 rounded-2xl glass-effect-neon hover:glass-effect-ultra hover:text-primary transition-all duration-300 text-muted-foreground hover:shadow-xl shadow-primary/10 group relative overflow-hidden"
              aria-label="Search"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <Search className="h-5 w-5 relative z-10 group-hover:scale-110 transition-transform duration-300" />
            </button>

            {/* Enhanced Auth Buttons */}
            <div className="hidden sm:flex items-center space-x-3">
              {/* <Link href="/login">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl px-5 py-2 hover:bg-primary/15 text-foreground hover:text-primary transition-all duration-300 hover:shadow-lg hover:scale-105 relative overflow-hidden group"
                >
                  <span className="relative z-10">trang profile ảo</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Button>
              </Link>

              <button
                onClick={() => auth.signinRedirect()}
                className="rounded-xl px-5 py-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105 relative overflow-hidden group"
              >
                <span className="relative z-10">Sign in/Register</span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button> */}
              <UserMenu />
            </div>

            {/* Enhanced Mobile Menu Button */}
            <button
              className="md:hidden flex items-center justify-center h-14 w-14 rounded-2xl glass-effect-ultra border border-primary/40 hover:glass-effect-neon hover:text-primary hover:border-primary/70 text-muted-foreground transition-all duration-300 hover:shadow-xl shadow-primary/20 group relative overflow-hidden hover:scale-105"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 transition-transform duration-300 group-hover:scale-110">
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-primary/30 glass-effect-ultra backdrop-blur-2xl animate-fade-in shadow-2xl shadow-primary/10 bg-director-pattern relative overflow-hidden">
          {/* Mobile menu background effects */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-primary/5"></div>
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"></div>

          <div className="container px-6 py-8 flex flex-col space-y-3 relative">
            {/* Enhanced Mobile Nav Items */}
            <MobileNavItem
              href="/"
              label="Home"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <MobileNavItem
              href="/movies"
              label="Movies"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <MobileNavItem
              href="/cinemas"
              label="Cinemas"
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

            {/* Enhanced Auth Section */}
            <div className="pt-6 border-t border-primary/20 flex flex-col space-y-4 relative">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>

              {/* <Link href="/login" className="w-full">
                <Button
                  variant="outline"
                  className="w-full rounded-2xl py-4 border-primary/50 glass-effect-strong hover:border-primary/70 hover:bg-primary/15 text-foreground hover:text-primary transition-all duration-300 hover:shadow-xl hover:shadow-primary/20 font-medium text-lg group relative overflow-hidden"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative z-10">Sign In</span>
                </Button>
              </Link>

              <Link href="/register" className="w-full">
                <Button
                  className="w-full rounded-2xl py-4 bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:via-primary/80 hover:to-primary/70 shadow-xl hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 font-medium text-lg group relative overflow-hidden hover:scale-[1.02]"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative z-10">Register</span>
                </Button>
              </Link> */}
              <UserMenu />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

// Helper components for navigation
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
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150); // 150ms delay before closing
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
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
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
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
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <span className="relative z-10">{label}</span>
        </Link>
      )}

      {isDropdown && isOpen && (
        <div className="absolute top-full left-0 mt-2 z-[9999]">{children}</div>
      )}
    </div>
  );
}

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
      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <span className="relative z-10">{label}</span>
    </Link>
  );
}

function DropdownMenu({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-52 origin-top-left rounded-2xl glass-effect-strong backdrop-blur-xl shadow-2xl shadow-primary/10 border border-border/30 animate-fade-in overflow-hidden min-w-max">
      <div className="py-2">{children}</div>
    </div>
  );
}

function DropdownItem({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="block px-5 py-3 text-sm hover:bg-primary/15 hover:text-primary transition-all duration-300 text-foreground/80 hover:text-foreground font-medium border-l-2 border-transparent hover:border-primary/50 hover:pl-6"
    >
      {children}
    </Link>
  );
}
