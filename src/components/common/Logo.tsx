import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = "", size = 40 }) => {
  return (
    <div 
      className={`relative flex items-center justify-center ${className}`} 
      style={{ width: size, height: size }}
    >
      {/* Hexagonal Background Layer */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-cyan-400 via-purple-500 to-blue-600 shadow-[0_0_20px_rgba(0,242,255,0.3)]"
        style={{ 
          clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
        }}
      />
      
      {/* Inner White Circle */}
      <div 
        className="relative z-10 bg-white rounded-full flex flex-col items-center justify-center group-hover:scale-110 transition-transform duration-300"
        style={{ width: '70%', height: '70%' }}
      >
        {/* Simple Roof Shape using CSS */}
        <div 
          className="bg-blue-600 mb-0.5"
          style={{ 
            width: '60%', 
            height: '15%', 
            clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)" 
          }} 
        />
        {/* Bitcoin Style 'B' */}
        <span 
          className="font-black text-orange-500 leading-none select-none"
          style={{ fontSize: size * 0.35, marginTop: '-2px' }}
        >
          ₿
        </span>
      </div>
      
      {/* Glow Effect Overlay */}
      <div 
        className="absolute inset-0 bg-cyan-400/20 blur-md opacity-50 rounded-full"
        style={{ 
            clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
        }}
      />
    </div>
  );
};
