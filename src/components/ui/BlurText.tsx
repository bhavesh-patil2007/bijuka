'use client';

import React from 'react';

interface BlurTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'p' | 'span';
}

/**
 * React Bits BlurText-inspired reveal-once text animation.
 * Uses pure CSS keyframes for zero JS bundle overhead and respects prefers-reduced-motion.
 */
export function BlurText({ text, className = '', as = 'h1' }: BlurTextProps) {
  const Tag = as;
  return (
    <Tag className={`reveal-blur ${className}`}>
      {text}
    </Tag>
  );
}
