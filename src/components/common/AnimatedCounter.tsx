import React, { useEffect, useState } from 'react';

interface AnimatedCounterProps {
  value: number | string;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 800,
  prefix = '',
  suffix = '',
  className = '',
}) => {
  // If string contains non-numeric characters (e.g. "$12,400" or "94.5%"), extract base number
  const numString = String(value).replace(/[^0-9.-]+/g, '');
  const targetNumber = parseFloat(numString);
  const isNumeric = !isNaN(targetNumber);

  const [currentDisplay, setCurrentDisplay] = useState<number>(0);

  useEffect(() => {
    if (!isNumeric) return;

    let startTimestamp: number | null = null;
    const startValue = 0;
    const diff = targetNumber - startValue;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = startValue + diff * easeProgress;
      setCurrentDisplay(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    const animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [targetNumber, isNumeric, duration]);

  if (!isNumeric) {
    return <span className={className}>{value}</span>;
  }

  // Format with commas and appropriate decimal places
  const hasDecimals = String(targetNumber).includes('.');
  const formattedNumber = currentDisplay.toLocaleString(undefined, {
    minimumFractionDigits: hasDecimals ? 1 : 0,
    maximumFractionDigits: hasDecimals ? 1 : 0,
  });

  return (
    <span className={className}>
      {prefix}
      {formattedNumber}
      {suffix}
    </span>
  );
};
