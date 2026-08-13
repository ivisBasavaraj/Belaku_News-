import React from 'react';

interface HeaderMastheadProps {
  className?: string;
  onClick?: () => void;
}

export const HeaderMasthead: React.FC<HeaderMastheadProps> = ({ className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`w-full select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <img
        src="/header_image.png"
        alt="Raichuru Belaku Newspaper Header Masthead"
        className="w-full block"
        style={{ display: 'block', width: '100%', maxHeight: '180px', objectFit: 'contain', objectPosition: 'center' }}
      />
    </div>
  );
};
