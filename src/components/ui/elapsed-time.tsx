// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import {
  calculateElapsedTime,
  getElapsedTimeColor
} from '@/lib/utils/elapsed-time';
import { IconClock } from '@tabler/icons-react';

interface ElapsedTimeProps {
  createdAt: string | Date;
  className?: string;
}

export function ElapsedTime({ createdAt, className = '' }: ElapsedTimeProps) {
  const [elapsedTime, setElapsedTime] = useState(
    calculateElapsedTime(createdAt)
  );
  const [colorClass, setColorClass] = useState(getElapsedTimeColor(createdAt));

  useEffect(() => {
    const updateElapsedTime = () => {
      setElapsedTime(calculateElapsedTime(createdAt));
      setColorClass(getElapsedTimeColor(createdAt));
    };

    // Update immediately
    updateElapsedTime();

    // Update every 60 seconds
    const interval = setInterval(updateElapsedTime, 60000);

    return () => clearInterval(interval);
  }, [createdAt]);

  return (
    <div
      className={`flex items-center gap-1 text-sm font-medium ${colorClass} ${className}`}
    >
      <IconClock className='h-4 w-4' />
      <span>{elapsedTime}</span>
    </div>
  );
}
