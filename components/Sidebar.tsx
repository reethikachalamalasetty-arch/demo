
import React from 'react';
import { PAGES } from '../constants';
import type { PageId } from '../types';
import { VisionIcon } from './icons/VisionIcon';

interface SidebarProps {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
  return (
    <nav className="w-64 bg-gray-900/70 backdrop-blur-lg border-r border-gray-800 flex flex-col p-4 space-y-2">
      <div className="flex items-center space-x-3 mb-6 p-2">
        <VisionIcon className="w-10 h-10 text-cyan-400" />
        <h2 className="text-xl font-bold whitespace-nowrap">CV Explorer</h2>
      </div>
      {PAGES.map((page) => (
        <button
          key={page.id}
          onClick={() => setActivePage(page.id)}
          className={`flex items-center space-x-3 p-3 rounded-lg text-left transition-all duration-200 ${
            activePage === page.id
              ? 'bg-cyan-500/20 text-cyan-300 shadow-md'
              : 'text-gray-400 hover:bg-gray-800 hover:text-white'
          }`}
        >
          <page.icon className="w-6 h-6" />
          <span className="font-medium">{page.title}</span>
        </button>
      ))}
    </nav>
  );
};