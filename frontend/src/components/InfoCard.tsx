import React from 'react';

interface ListItem {
  label: string;
  value: string;
}

export default function InfoCard({ title, description, list }: { title: string; description?: string; list: ListItem[] }) {
  return (
    <div className="bg-glass p-4 text-color-text-light">
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      {description && <p className="mb-2 text-sm">{description}</p>}
      <ul className="space-y-1">
        {list.map((item, idx) => (
          <li key={idx} className="flex justify-between text-sm">
            <span>{item.label}</span>
            <span className="font-medium">{item.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
