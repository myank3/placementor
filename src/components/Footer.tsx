import React from 'react';
import { Link } from 'react-router-dom';


export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-stone-900/10 dark:border-white/10 bg-[#eae2d3] dark:bg-[#090807] text-[#181512] dark:text-stone-200 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="pt-5 border-t border-stone-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-stone-600 dark:text-stone-400">
          <div className="font-mono">
            {'\u00A9'} {new Date().getFullYear()} Placementor
          </div>

          
          </div>
            <p className="text-xs text-stone-600 dark:text-stone-400">
              C# Data Structures, Algorithms & Live Compiler Studio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-stone-700 dark:text-stone-300">
            <Link to="/problems" className="hover:underline">
              Problems
            </Link>
            <Link to="/compiler" className="hover:underline">
              Compiler
            </Link>
            <Link to="/roadmap" className="hover:underline">
              Roadmap
            </Link>
            <Link to="/about" className="hover:underline">
              About Me
            </Link>
            <Link to="/terms" className="hover:underline">
              Terms & Conditions
            </Link>
            <Link to="/ask-help" className="hover:underline">
              Support
            </Link>
          </div>
        </div>

        
        
      </div>
    </footer>
  );
};