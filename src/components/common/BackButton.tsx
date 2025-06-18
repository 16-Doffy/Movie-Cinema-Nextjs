import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  href: string;
  label?: string;
  className?: string;
}

const BackButton: React.FC<BackButtonProps> = ({ href, label = 'Back', className = '' }) => (
  <Link
    href={href}
    className={`inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-4 py-2 rounded-full transition-all duration-300 hover:shadow-lg group ${className}`}
  >
    <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
    {label}
  </Link>
);

export default BackButton; 