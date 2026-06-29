'use client';
import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const chars = '!<>-_\\\\/[]{}—=+*^?#________';

export function ScrambleText({ text, as = 'span', style }: { text: string; as?: any; style?: React.CSSProperties }) {
  const [displayText, setDisplayText] = useState(text);
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if (!isInView) return;

    let iteration = 0;
    const maxIterations = text.length;
    
    const interval = setInterval(() => {
      setDisplayText(
        text
          .split('')
          .map((char, index) => {
            if (index < iteration) {
              return text[index];
            }
            if (char === ' ') return ' ';
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );
      
      if (iteration >= maxIterations) {
        clearInterval(interval);
      }
      
      iteration += 1 / 3; // speed of resolving
    }, 30);

    return () => clearInterval(interval);
  }, [isInView, text]);

  const Component = as;

  return (
    <Component ref={ref} style={style}>
      {displayText}
    </Component>
  );
}
