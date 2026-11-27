import React from 'react';

export const metadata = {
  title: 'Urban Air Quality Assistant',
  description: 'Breathe Better. Live Healthier.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
