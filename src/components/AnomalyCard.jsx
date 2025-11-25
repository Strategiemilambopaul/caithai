import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export default function AnomalyCard({ anomaly, selected, onClick }) {
  return (
    <div
      className={`cursor-pointer transition-all rounded-lg border p-3 ${
        selected ? 'ring-2 ring-primary' : 'border-gray-200'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium text-sm">{anomaly.type}</span>
        <Badge variant={anomaly.severity === 'high' ? 'destructive' : anomaly.severity === 'medium' ? 'default' : 'secondary'}>
          {anomaly.severity}
        </Badge>
      </div>
      <div className="text-xs text-muted-foreground mb-2">
        Confidence: {Math.round(anomaly.confidence * 100)}%
      </div>
      <Progress value={anomaly.confidence * 100} className="h-1" />
    </div>
  );
}
