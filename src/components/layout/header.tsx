"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, X, Search, User, ChevronDown } from "lucide-react";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
        "sticky top-0 z-40 w-full transition-all duration-200",
        isScrolled
          ? "bg-background/95 backdrop-blur-md shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="container px-4 mx-auto">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <Image
                src="/Logo.png"
                alt="TixCiné"
                width={140}
                height={40}
                className="object-contain"
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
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
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <button
              className="hidden sm:flex items-center justify-center h-10 w-10 rounded-full hover:bg-accent hover:text-accent-foreground transition-colors"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>

            <div className="hidden sm:flex space-x-2">
              <Link href="/login">
                <Button variant="outline" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </div>

            <button
              className="md:hidden flex items-center justify-center h-10 w-10 rounded-full hover:bg-accent hover:text-accent-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t">
          <div className="container px-4 py-4 flex flex-col space-y-4">
            <Link
              href="/"
              className="px-2 py-2 rounded-md hover:bg-accent hover:text-accent-foreground"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/movies"
              className="px-2 py-2 rounded-md hover:bg-accent hover:text-accent-foreground"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Movies
            </Link>
            <Link
              href="/cinemas"
              className="px-2 py-2 rounded-md hover:bg-accent hover:text-accent-foreground"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Cinemas
            </Link>
            <Link
              href="/promotions"
              className="px-2 py-2 rounded-md hover:bg-accent hover:text-accent-foreground"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Promotions
            </Link>
            <Link
              href="/about"
              className="px-2 py-2 rounded-md hover:bg-accent hover:text-accent-foreground"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              About
            </Link>
            <div className="pt-2 border-t flex flex-col space-y-2">
              <Link href="/login" className="w-full">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Sign In
                </Button>
              </Link>
              <Link href="/register" className="w-full">
                <Button
                  className="w-full"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Register
                </Button>
              </Link>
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

  return (
    <div className="relative" onMouseLeave={() => setIsOpen(false)}>
      {isDropdown ? (
        <button
          className={cn(
            "flex items-center px-3 py-2 text-sm font-medium rounded-md hover:bg-accent hover:text-accent-foreground transition-colors",
            className
          )}
          onClick={() => setIsOpen(!isOpen)}
          onMouseEnter={() => setIsOpen(true)}
        >
          {label}
          <ChevronDown className="ml-1 h-4 w-4" />
        </button>
      ) : (
        <Link
          href={href}
          className={cn(
            "px-3 py-2 text-sm font-medium rounded-md hover:bg-accent hover:text-accent-foreground transition-colors",
            className
          )}
        >
          {label}
        </Link>
      )}

      {isDropdown && isOpen && children}
    </div>
  );
}

function DropdownMenu({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute left-0 mt-1 w-48 origin-top-left rounded-md bg-card shadow-lg ring-1 ring-black/5 focus:outline-none">
      <div className="py-1">{children}</div>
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
      className="block px-4 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
    >
      {children}
    </Link>
  );
}
