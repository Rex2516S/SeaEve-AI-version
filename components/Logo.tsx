import React from 'react';

interface LogoProps {
  size?: 'small' | 'large';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ size = 'large', className = '' }) => {
  const textSize = size === 'large' ? 'text-6xl md:text-8xl' : 'text-xl';
  
  return (
    <h1 
      className={`font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 ${textSize} ${className}`}
      style={{ lineHeight: 1.2 }}
    >
      SeaEve
    </h1>
  );
};

export default Logo;