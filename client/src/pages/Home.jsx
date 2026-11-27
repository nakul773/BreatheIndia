import React from 'react';
import HeroBanner from '../components/HeroBanner';
import AQICard from '../components/AQICard';
import AIButton from '../components/AIButton';
import './Home.css';
import AQIDashboard from '../components/AQIDashboard';

export default function Home() {
  return (
    <div className="space-y-6">
      <HeroBanner />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <AQICard />
        <AIButton />
        <AQIDashboard />
      </div>
    </div>
  );
}
