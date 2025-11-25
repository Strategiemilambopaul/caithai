import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function SearchInput({ value, onChange, placeholder, isDarkMode }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full pl-8 pr-3 py-2 rounded border focus:outline-none ${
        isDarkMode
          ? 'bg-gray-800 border-gray-600 text-gray-100 placeholder-gray-400'
          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
      }`}
    />
  );
}

