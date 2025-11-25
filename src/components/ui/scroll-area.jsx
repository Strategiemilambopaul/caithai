import React from 'react';
import clsx from 'clsx';

export const ScrollArea = ({ children, className }) => (
  <div className={clsx('overflow-y-auto', className)}>{children}</div>
);
