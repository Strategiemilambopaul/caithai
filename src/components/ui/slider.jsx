import React from 'react';
import clsx from 'clsx';

export const Slider = ({ value, onValueChange, min = 0, max = 100, step = 1, className }) => (
  <input
    type="range"
    value={value[0]}
    onChange={(e) => {
      const val = parseFloat(e.target.value);
      onValueChange([val]);
    }}
    min={min}
    max={max}
    step={step}
    className={clsx('w-full', className)}
  />
);
