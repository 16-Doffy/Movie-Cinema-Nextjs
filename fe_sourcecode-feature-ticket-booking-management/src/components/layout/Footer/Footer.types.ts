export interface FooterLink {
  name: string;
  href: string;
}

export interface FooterSection {
  title: string;
  links: FooterLink[];
}

export interface FooterProps {
  /**
   * Footer sections with links
   */
  sections: FooterSection[];
  
  /**
   * Copyright text
   */
  copyright?: string;
  
  /**
   * Social media links
   */
  socialLinks?: {
    name: string;
    href: string;
    icon: React.ReactNode;
  }[];
} 