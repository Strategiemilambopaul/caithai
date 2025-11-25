import React from 'react';
import clsx from 'clsx';

export const Badge = ({ children, variant = 'default', className, ...props }) => {
  const variants = {
    default: 'bg-gray-200 text-gray-800',
    destructive: 'bg-red-500 text-white',
    secondary: 'bg-blue-500 text-white'
  };
  return (
    <span
      className={clsx(
        'inline-block rounded-full text-xs font-semibold px-2 py-0.5',
        variants[variant] || variants.default,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
