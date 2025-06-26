import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'order';  
  highlighted?: boolean;
  useBaseStyle?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',  
  className = '',
  highlighted = false,
  useBaseStyle = false,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variants = {
    primary: 'bg-primary-500 text-white hover:bg-primary-600 focus:ring-primary-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500',
    danger: 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-500'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
    order: 'px-4 py-2 rounded'
  };

  

  const activeClass='bg-gradient-to-r from-primary/20 to-accent/20 text-white';
  const inactiveClass= 'bg-muted text-muted-foreground';
  

  return (
    <button
      className={`${useBaseStyle ? baseStyles : ''} ${variants[variant]}
       ${sizes[size]} ${className} ${highlighted ? activeClass : inactiveClass
    }`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button; 