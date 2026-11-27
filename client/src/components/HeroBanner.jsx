// src/components/HeroBanner.jsx
import React from 'react';
import heroBg from '../assets/hero-bg.jpg'; // place in public or src/assets
import robotImg from '../assets/robot-3d.png';

export default function HeroBanner() {
  return (
    <section
      className="relative h-64 bg-cover bg-center flex items-center justify-center rounded-xl bg-gray-800"
      style={heroBg ? { backgroundImage: `url(${heroBg})` } : {}}
    >
      <div className="text-center z-10">
        <h1 className="text-4xl font-extrabold text-white drop-shadow-md">
          Urban Air Quality Assistant
        </h1>
      </div>
      <img
        src={robotImg}
        alt="Robot mascot"
        className="absolute right-8 top-1/2 w-32 h-32 -translate-y-1/2"
      />
      {/* Removed overlay that was covering content */}
    </section>
  );
}
