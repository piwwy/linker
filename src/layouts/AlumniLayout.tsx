import React from 'react';
import AlumniNavbar from './AlumniNavbar';

interface AlumniLayoutProps {
  children: React.ReactNode;
}

const AlumniLayout: React.FC<AlumniLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* 1. The Top Navigation */}
      <AlumniNavbar />

      {/* 2. Main Content Area (Centered like Upwork) */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default AlumniLayout;