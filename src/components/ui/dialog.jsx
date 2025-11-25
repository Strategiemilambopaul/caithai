import React from 'react';
import clsx from 'clsx';

export const Dialog = ({ open, children }) => (
  <div className={clsx(
    'fixed inset-0 flex items-center justify-center',
    open ? 'visible' : 'invisible'
  )}>
    {children}
  </div>
);

export const DialogContent = ({ children, className }) => (
  <div className={clsx('bg-white rounded-lg shadow-xl max-w-3xl w-full', className)}>{children}</div>
);

export const DialogHeader = ({ children, className }) => (
  <div className={clsx('border-b p-4 rounded-t-lg', className)}>{children}</div>
);

export const DialogTitle = ({ children, className }) => (
  <h2 className={clsx('text-lg font-semibold', className)}>{children}</h2>
);
