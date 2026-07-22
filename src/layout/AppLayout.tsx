import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { AlertItem } from '../types';

interface AppLayoutProps {
  alerts: AlertItem[];
  onMarkAllRead: () => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ alerts, onMarkAllRead }) => {
  const location = useLocation();
  const isDashboard = location.pathname === '/';

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-200">
      <Header alerts={alerts} onMarkAllRead={onMarkAllRead} />

      <main className="flex-1 overflow-y-auto scrollbar-thin">
        {isDashboard ? (
          <Outlet />
        ) : (
          <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-10">
            <Outlet />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default AppLayout;
