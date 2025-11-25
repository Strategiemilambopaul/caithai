import React from 'react';
import clsx from 'clsx';

export const Card = ({ children, className, ...props }) => (
  <div className={clsx('rounded-lg border bg-white shadow-sm', className)} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ children, className, ...props }) => (
  <div className={clsx('border-b p-4 bg-gray-50 rounded-t-lg', className)} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ children, className, ...props }) => (
  <h3 className={clsx('text-lg font-semibold', className)} {...props}>
    {children}
  </h3>
);

export const CardContent = ({ children, className, ...props }) => (
  <div className={clsx('p-4', className)} {...props}>
    {children}
  </div>
);
