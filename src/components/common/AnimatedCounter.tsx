import React, { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ 
  value, 
  duration = 1000, 
  prefix = '$', 
  suffix = '', 
  decimals = 0 
}) => {
  const [count, setCount] = useState(0);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
  
  useEffect(() => {
    if (inView) {
      let start = 0;
      const end = value;
      const increment = end / (duration / 16);
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(start);
        }
      }, 16);
      return () => clearInterval(timer);
    }
  }, [inView, value, duration]);
  
  const formattedValue = count.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  
  return (
    <span ref={ref} className="font-mono">
      {prefix}{formattedValue}{suffix}
    </span>
  );
};

export default AnimatedCounter;
