import React from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AQICard from './components/AQICard';
import InfoCard from './components/InfoCard';
import RobotMascot from './components/RobotMascot';
import LocationSelector from './components/LocationSelector';

const demoAQI = {
  city: 'Delhi',
  aqi: 172,
  category: 'Very Poor', // demo data, mark as such
  pm25: 92,
  pm10: 150,
  mainPollutant: 'PM2.5',
};

const demoPlan = {
  title: "Today's Plan",
  description: 'Based on current AQI and your profile, here are suggestions.',
  items: [
    { label: 'Outdoor window time', value: '08:00‑10:00' },
    { label: 'Mask level', value: 'N95' },
    { label: 'Commute', value: 'Metro preferred' },
  ],
};

const demoHacks = {
  title: 'Indoor Air‑Quality Hacks',
  tips: [
    { title: 'Open windows early', cost: '₹0', effort: 'Low' },
    { title: 'Use wet cloths', cost: '₹100', effort: 'Medium' },
    { title: 'Place indoor plants', cost: '₹200', effort: 'Low' },
  ],
};

const demoImpact = {
  title: 'Impact of Your Choices',
  pm25Reduced: 12, // µg/m³ (demo)
  co2Saved: 0.8, // kg (demo)
  cigarettesEq: 3, // cigarettes (demo)
  moneySaved: 150, // ₹ (demo)
};

export default function App() {
  const [coords, setCoords] = React.useState<{ lat: number; lon: number } | null>(null);

  const handleLocationSelect = (lat: number, lon: number) => {
    setCoords({ lat, lon });
  };

  return (
    <div className="flex min-h-screen font-sans">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-auto" style={{ backgroundImage: "url('/background.jpg')", backgroundSize: 'cover' }}>
        {/* Header / hero */}
        <Header />

        {/* Location selector */}
        <div className="p-4">
          <LocationSelector onSelect={handleLocationSelect} />
        </div>

        {/* Cards container */}
        <div className="p-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {coords && (
            <AQICard latitude={coords.lat} longitude={coords.lon} />
          )}
          <InfoCard title={demoPlan.title} description={demoPlan.description} list={demoPlan.items} />
          <InfoCard
            title={demoHacks.title}
            description=""
            list={demoHacks.tips.map(t => ({ label: t.title, value: `Cost: ${t.cost}, Effort: ${t.effort}` }))}
          />
          <InfoCard
            title={demoImpact.title}
            description=""
            list={[
              { label: 'PM2.5 reduced', value: `${demoImpact.pm25Reduced} µg/m³` },
              { label: 'CO₂ saved', value: `${demoImpact.co2Saved} kg` },
              { label: 'Cigarettes eq.', value: `${demoImpact.cigarettesEq}` },
              { label: 'Money saved', value: `₹${demoImpact.moneySaved}` },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
