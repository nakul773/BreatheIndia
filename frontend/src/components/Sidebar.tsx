import React from 'react';
import { HomeIcon, LightBulbIcon, MapIcon, ChartBarIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

const navItems = [
  { name: 'Home', icon: HomeIcon },
  { name: 'Personalized Tips', icon: LightBulbIcon },
  { name: 'Air Quality Map', icon: MapIcon },
  { name: 'Impact Tracker', icon: ChartBarIcon },
  { name: 'Eco Choices', icon: LightBulbIcon }, // reuse icon
  { name: 'Settings', icon: Cog6ToothIcon },
];

export default function Sidebar() {
  return (
    <motion.nav
      className="hidden md:flex flex-col w-64 p-6 bg-bg-dark text-color-text-light"
      initial={{ x: -200, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <h2 className="text-2xl font-semibold mb-8">Vayu Mitra</h2>
      <ul className="space-y-4">
        {navItems.map((item) => (
          <li key={item.name} className="flex items-center space-x-3 hover:text-emerald transition-colors">
            <item.icon className="h-6 w-6" />
            <span>{item.name}</span>
          </li>
        ))}
      </ul>
    </motion.nav>
  );
}
