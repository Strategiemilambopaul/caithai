import React from 'react';
import { XCircle, CheckCircle, AlertTriangle } from 'lucide-react';

export default function StatusBadge({ status, isDarkMode }) {
  const baseSize = 'h-4 w-4';
  
  switch (status) {
    case 'positive':
      return (
        <XCircle className={`${baseSize} ${isDarkMode ? 'text-red-400' : 'text-red-500'}`} />
      );
    case 'negative':
      return (
        <CheckCircle className={`${baseSize} ${isDarkMode ? 'text-green-400' : 'text-green-500'}`} />
      );
    case 'pending':
      return (
        <AlertTriangle className={`${baseSize} ${isDarkMode ? 'text-yellow-400' : 'text-yellow-500'}`} />
      );
    default:
      return null;
  }
}
