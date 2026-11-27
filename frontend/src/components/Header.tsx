import React from 'react';
import RobotMascot from './RobotMascot';
import { motion } from 'framer-motion';

export default function Header() {
  return (
    <section className="relative h-64 md:h-80 flex items-center justify-between p-6 bg-gradient-to-r from-emerald to-cyan text-color-text-light">
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black/30" />
      <motion.div
        className="relative z-10 max-w-xl"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl md:text-5xl font-bold mb-2">Urban Air Quality Assistant</h1>
        <p className="text-lg md:text-xl">Stay safe, breathe easy.</p>
      </motion.div>
      <motion.div
        className="relative z-10 w-32 h-32 md:w-48 md:h-48"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <RobotMascot />
      </motion.div>
    </section>
  );
}
