import Link from "next/link";
import Image from "next/image";
import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Footer() {
  return (
    <footer className="bg-gradient-to-br from-primary/5 via-transparent to-primary/3 text-foreground border-t border-border relative overflow-hidden">
      {/* Ticket pattern background */}
      <div className="absolute inset-0 bg-ticket-pattern opacity-50 animate-bubble-shift" />
      <div className="container mx-auto px-4 py-12 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Logo and About */}
          <div>
            <Link href="/" className="flex items-center space-x-2 mb-5">
              <Image
                src="/Logo.png"
                alt="Logo"
                width={180}
                height={120}
                className="object-contain"
                style={{ width: "auto", height: "auto" }}
              />
            </Link>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              Experience the magic of cinema with premium comfort and
              state-of-the-art technology. Your perfect movie experience starts
              here.
            </p>
            <div className="flex space-x-3">
              <SocialIcon icon={<Facebook size={18} />} label="Facebook" />
              <SocialIcon icon={<Twitter size={18} />} label="Twitter" />
              <SocialIcon icon={<Instagram size={18} />} label="Instagram" />
              <SocialIcon icon={<Youtube size={18} />} label="YouTube" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-5 relative inline-block text-foreground">
              Quick Links
              <span className="absolute -bottom-2 left-0 w-1/2 h-0.5 bg-primary rounded-full"></span>
            </h3>
            <ul className="space-y-3">
              <FooterLink href="/">Home</FooterLink>
              <FooterLink href="/movies">Movies</FooterLink>
              <FooterLink href="/cinemas">Cinemas</FooterLink>
              <FooterLink href="/promotions">Promotions</FooterLink>
              <FooterLink href="/about">About Us</FooterLink>
              <FooterLink href="/contact">Contact Us</FooterLink>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-lg mb-5 relative inline-block text-foreground">
              Support
              <span className="absolute -bottom-2 left-0 w-1/2 h-0.5 bg-primary rounded-full"></span>
            </h3>
            <ul className="space-y-3">
              <FooterLink href="/faq">FAQ</FooterLink>
              <FooterLink href="/terms">Terms of Service</FooterLink>
              <FooterLink href="/privacy">Privacy Policy</FooterLink>
              <FooterLink href="/refund">Refund Policy</FooterLink>
              <FooterLink href="/help">Help Center</FooterLink>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-semibold text-lg mb-5 relative inline-block text-foreground">
              Stay Updated
              <span className="absolute -bottom-2 left-0 w-1/2 h-0.5 bg-primary rounded-full"></span>
            </h3>
            <p className="text-sm text-muted-foreground mb-5">
              Subscribe to our newsletter for special offers, new releases, and
              more!
            </p>
            <div className="flex space-x-2">
              <Input
                type="email"
                placeholder="Your email address"
                className="max-w-[220px] bg-card border-border rounded-lg text-foreground placeholder:text-muted-foreground"
              />
              <Button className="rounded-lg bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80">
                Subscribe
              </Button>
            </div>
            <div className="mt-6 space-y-3">
              <ContactInfo icon={<Mail size={16} />} text="hello@tixcine.com" />
              <ContactInfo
                icon={<Phone size={16} />}
                text="+1 (555) 123-4567"
              />
              <ContactInfo
                icon={<MapPin size={16} />}
                text="123 Movie St, Cinemaville"
              />
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-border mt-12 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} TixCiné. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link
                href="/terms"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Terms
              </Link>
              <Link
                href="/privacy"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Privacy
              </Link>
              <Link
                href="/cookies"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Helper components
function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
      >
        {children}
      </Link>
    </li>
  );
}

function SocialIcon({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <a
      href="#"
      className="h-9 w-9 rounded-full glass-effect flex items-center justify-center hover:glass-effect-strong hover:text-primary transition-all duration-300 text-muted-foreground border border-border/50 hover:border-primary/50 hover:shadow-lg animate-bubble-pulse"
      aria-label={label}
    >
      {icon}
    </a>
  );
}

function ContactInfo({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center space-x-3 text-sm text-muted-foreground group">
      <span className="text-primary group-hover:text-primary/80 transition-colors">
        {icon}
      </span>
      <span className="group-hover:text-foreground transition-colors">
        {text}
      </span>
    </div>
  );
}
