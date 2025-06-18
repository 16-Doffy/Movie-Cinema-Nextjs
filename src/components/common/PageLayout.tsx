import React from 'react';

interface PageLayoutProps {
  children: React.ReactNode;
  className?: string;
}

const PageLayout: React.FC<PageLayoutProps> = ({ children, className = '' }) => (
  <div className={`min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12 ${className}`}>
    {/* Background Patterns */}
    <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
    <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>
    <div className="container mx-auto px-4 py-8 relative">
      {children}
    </div>
  </div>
);

export default PageLayout; 