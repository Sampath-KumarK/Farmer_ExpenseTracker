import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';

const AppLayout = () => {
  return (
    <div className="app-layout">
      {/* Sidebar - hidden on mobile, visible on desktop */}
      <Sidebar />

      <div className="app-main">
        {/* Top Navbar */}
        <Navbar />

        {/* Dynamic Route View Content */}
        <main className="app-content">
          <Outlet />
        </main>

        {/* Bottom Nav - visible on mobile, hidden on desktop */}
        <BottomNav />
      </div>
    </div>
  );
};

export default AppLayout;
