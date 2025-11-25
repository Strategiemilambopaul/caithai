import React from 'react';
import clsx from 'clsx';

export const Progress = ({ value, className }) => (
  <div className={clsx('w-full h-2 bg-gray-200 rounded-full', className)}>
    <div
      className="h-full rounded-full bg-blue-600"
      style={{ width: `${value}%` }}
    />
  </div>
);
