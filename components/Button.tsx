import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const baseClasses = "px-4 py-2 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-rice-blue text-white hover:bg-blue-900 shadow-md",
    secondary: "bg-rice-gray text-white hover:bg-gray-600 shadow-md",
    danger: "bg-red-600 text-white hover:bg-red-700 shadow-md",
    ghost: "bg-transparent text-rice-blue hover:bg-blue-50 border border-rice-blue",
  };

  return (
    <button 
      className={`${baseClasses} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${props.disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
