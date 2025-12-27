import React from 'react';
import { ThemePreference } from '../types';
import { SunIcon, MoonIcon, MonitorIcon } from './Icons';

interface ThemeToggleProps {
  currentTheme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  isCollapsed: boolean;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ currentTheme, onThemeChange, isCollapsed }) => {
  return (
    <div className={`flex flex-col gap-2 mt-auto p-2 border-t border-border ${isCollapsed ? 'items-center' : ''}`}>
      {!isCollapsed && <span className="text-xs font-medium text-gray-500 uppercase px-2 mb-1">Theme</span>}
      
      <div className={`flex ${isCollapsed ? 'flex-col' : 'flex-row'} bg-surface rounded-lg p-1 gap-1`}>
        <button
          onClick={() => onThemeChange('light')}
          className={`p-2 rounded-md transition-all flex items-center justify-center ${
            currentTheme === 'light' 
              ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600 dark:text-blue-400' 
              : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
          title="Light Mode"
        >
          <SunIcon className="w-4 h-4" />
        </button>
        <button
          onClick={() => onThemeChange('dark')}
          className={`p-2 rounded-md transition-all flex items-center justify-center ${
            currentTheme === 'dark' 
              ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600 dark:text-blue-400' 
              : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
           title="Dark Mode"
        >
          <MoonIcon className="w-4 h-4" />
        </button>
        <button
          onClick={() => onThemeChange('system')}
          className={`p-2 rounded-md transition-all flex items-center justify-center ${
            currentTheme === 'system' 
              ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600 dark:text-blue-400' 
              : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
           title="Follow System"
        >
          <MonitorIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ThemeToggle;