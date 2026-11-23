import React, { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { LoadingBlock } from '../components/common';

export const AppLayout: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Braces matter: newer browsers can return a Promise from scrollTo.
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-200">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[3000] focus:m-2 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-10 py-8 lg:py-10">
          <Suspense fallback={<LoadingBlock />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AppLayout;
