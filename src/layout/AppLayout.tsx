import React, { Suspense, useEffect } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Header from './Header';
import Footer from './Footer';
import TabBar from './TabBar';
import { LoadingBlock } from '../components/common';
import { InstallBanner, OfflineBanner, UpdateBanner } from '../components/pwa/AppBanners';
import { useStandaloneClass } from '../hooks/usePwa';

export const AppLayout: React.FC = () => {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const reduce = useReducedMotion();
  useStandaloneClass();

  useEffect(() => {
    // Braces matter: newer browsers can return a Promise from scrollTo.
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="with-tabbar flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-3000 focus:m-2 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2">Skip to content</a>
      <OfflineBanner />
      <Header />
      <main id="main" className="flex-1">
        <div className="max-w-360 mx-auto px-3.5 sm:px-4 lg:px-10 py-5 lg:py-10 overflow-x-clip">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              initial={reduce ? false : { opacity: 0, x: 28, scale: 0.995 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, x: -20, transition: { duration: 0.14, ease: 'easeIn' } }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            >
              <Suspense fallback={<LoadingBlock />}>{outlet}</Suspense>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <Footer />
      <TabBar />
      <InstallBanner />
      <UpdateBanner />
    </div>
  );
};

export default AppLayout;
