import React from 'react';
import useStore from '../store';

export default function CitySelector() {
  const { selectedCity, setSelectedCity, cities } = useStore();
  const cityList = cities.length > 0 ? cities : [
    { name: 'Chennai' }, { name: 'Delhi' }, { name: 'Mumbai' },
  ];

  return (
    <select
      value={selectedCity}
      onChange={(e) => setSelectedCity(e.target.value)}
      className="px-4 py-2 rounded-xl bg-white/10 dark:bg-black/30 border border-white/20
                 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500
                 backdrop-blur-md cursor-pointer transition"
    >
      {cityList.map((c) => (
        <option key={c.name} value={c.name} className="bg-gray-900 text-white">
          {c.name}
        </option>
      ))}
    </select>
  );
}
