import React from 'react';
import { motion } from 'framer-motion';

export default function RobotMascot() {
  // Simple SVG robot with a green scarf (emerald color). Marked as demo.
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className="animate-bounce"
    >
      {/* Head */}
      <rect x="70" y="30" width="60" height="60" rx="10" fill="#fff" stroke="#ccc" strokeWidth="2" />
      {/* Eyes */}
      <circle cx="90" cy="55" r="5" fill="#333" />
      <circle cx="110" cy="55" r="5" fill="#333" />
      {/* Mouth */}
      <path d="M90 80 Q100 90 110 80" stroke="#333" strokeWidth="2" fill="none" />
      {/* Body */}
      <rect x="65" y="90" width="70" height="80" rx="12" fill="#fff" stroke="#ccc" strokeWidth="2" />
      {/* Arms */}
      <rect x="45" y="100" width="20" height="30" rx="5" fill="#fff" stroke="#ccc" strokeWidth="2" />
      <rect x="135" y="100" width="20" height="30" rx="5" fill="#fff" stroke="#ccc" strokeWidth="2" />
      {/* Legs */}
      <rect x="80" y="170" width="15" height="20" rx="3" fill="#fff" stroke="#ccc" strokeWidth="2" />
      <rect x="105" y="170" width="15" height="20" rx="3" fill="#fff" stroke="#ccc" strokeWidth="2" />
      {/* Green scarf */}
      <path d="M70 30 L130 30 L130 45 L70 45 Z" fill="var(--color-emerald)" />
    </svg>
  );
}
