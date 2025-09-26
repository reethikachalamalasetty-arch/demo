import React from 'react';

interface HeaderProps {
  title: string;
}

export const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm shadow-lg p-4 border-b border-gray-700">
      <h1 className="text-2xl font-bold text-cyan-400">{title}</h1>
    </header>
  );
};
