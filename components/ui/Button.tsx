import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'glass' | 'gold';
  fullWidth?: boolean;
  children?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  // Base styles: Rounded, Thick Border, 3D Offset
  const baseStyles = "relative font-black tracking-wide py-4 px-6 rounded-2xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 overflow-hidden border-b-4 active:border-b-0 active:translate-y-1 shadow-lg";
  
  const variants = {
    primary: "bg-violet-500 border-violet-800 text-white shadow-violet-900/40 hover:bg-violet-400",
    secondary: "bg-cyan-500 border-cyan-800 text-black shadow-cyan-900/40 hover:bg-cyan-400",
    danger: "bg-rose-500 border-rose-800 text-white shadow-rose-900/40 hover:bg-rose-400",
    gold: "bg-amber-400 border-amber-700 text-black shadow-amber-900/40 hover:bg-amber-300",
    ghost: "bg-transparent border-transparent text-white/60 hover:text-white hover:bg-white/5 shadow-none border-b-0 active:translate-y-0",
    glass: "bg-white/10 border-white/20 text-white backdrop-blur-md border-b-0 active:scale-95 shadow-none"
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.02 }}
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {/* Cartoon Shine */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/10 to-transparent skew-x-12 pointer-events-none" />
      <span className="relative z-10 flex items-center gap-2 drop-shadow-md">{children}</span>
    </motion.button>
  );
};

export default Button;