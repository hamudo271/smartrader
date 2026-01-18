
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'outline' | 'ghost';
    fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className = '', variant = 'primary', fullWidth = false, children, ...props }, ref) => {
        const baseStyles = 'inline-flex items-center justify-center rounded-[8px] font-medium transition-colors duration-200 focus:outline-none disabled:opacity-50 disabled:pointer-events-none';

        const variants = {
            primary: 'bg-[#4B68FF] text-white hover:bg-[#3d56d6]',
            outline: 'border border-[#3E4045] text-[#3E4045] hover:bg-gray-50',
            ghost: 'text-[#4B68FF] hover:bg-blue-50',
        };

        const widthStyles = fullWidth ? 'w-full' : '';

        return (
            <button
                ref={ref}
                className={`${baseStyles} ${variants[variant]} ${widthStyles} px-4 py-3 text-[18px] ${className}`}
                {...props}
            >
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';
