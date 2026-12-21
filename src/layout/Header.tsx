import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { AlertCircle, Bell, Moon, Sun } from 'lucide-react';
import { generateRegionalAlerts } from '../utils/alerts';
import CityPicker from '../components/ui/CityPicker';
import QuickSearch from '../components/ui/QuickSearch';
import { BrandLogo } from '../components/common';
import { SPRING } from '../components/motionPresets';
import { useLocationContext } from '../context/locationStore';
import { useEnvironmentalData } from '../hooks/useEnvironmentalData';
import { useTheme } from '../hooks/useTheme';
import { NAV_ITEMS } from './navigation';

const iconButton = 'press grid h-10 w-10 place-items-center rounded-full text-foreground hover:bg-accent cursor-pointer relative';
const severityColor = { critical: 'text-red-600 dark:text-red-400', high: 'text-orange-600 dark:text-orange-400', medium: 'text-yellow-700 dark:text-yellow-400' };

/** Horizontally scrolling category chips with a pill that slides to the active page. */
const ChipNav: React.FC = () => {
  const { pathname } = useLocation();
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const active = rowRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    active?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [pathname]);

  return (
    <nav aria-label="Main" className="max-w-360 mx-auto">
      <div ref={rowRef} className="snap-row fade-edges gap-1.5 px-4 lg:px-10 pb-2.5 pt-1">
        {NAV_ITEMS.map((item) => {
          const active = item.path === pathname;
          return (
            <NavLink key={item.path} to={item.path} end aria-current={active ? 'page' : undefined} className="press relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-bold whitespace-nowrap">
              {active && <motion.span layoutId="chip-pill" className="absolute inset-0 rounded-full bg-primary" transition={SPRING} />}
              <item.icon className={`relative h-4 w-4 ${active ? 'text-primary-foreground' : 'text-muted-foreground'}`} aria-hidden="true" />
              <span className={`relative ${active ? 'text-primary-foreground' : 'text-foreground'}`}>{item.name}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export const Header: React.FC = () => {
  const location = useLocation();
  const { selectedCity, isIndiaOverview } = useLocationContext();
  const { air, weather } = useEnvironmentalData();
  const [showAlerts, setShowAlerts] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [compact, setCompact] = useState(false);
  const { isDark, toggle } = useTheme();
  const alertRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();

  // Collapse the search and chip rows while scrolling down on small screens.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (y < 80) setCompact(false);
    else if (y > prev + 6) setCompact(true);
    else if (y < prev - 6) setCompact(false);
  });

  const alerts = useMemo(
    () => (isIndiaOverview ? [] : generateRegionalAlerts(selectedCity, air, weather)),
    [isIndiaOverview, selectedCity, air, weather],
  );
  const unread = alerts.filter((a) => !seen.includes(`${selectedCity.id}:${a.id}`));

  useEffect(() => {
    setShowAlerts(false);
    setCompact(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (alertRef.current && !alertRef.current.contains(e.target as Node)) setShowAlerts(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShowAlerts(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const toggleAlerts = () => {
    if (!showAlerts) setSeen((prev) => [...new Set([...prev, ...alerts.map((a) => `${selectedCity.id}:${a.id}`)])]);
    setShowAlerts(!showAlerts);
  };

  return (
    <header className="app-header app-chrome sticky top-0 z-1100 bg-background/85 backdrop-blur-xl border-b border-border shrink-0 print:hidden">
      <div className="relative z-20 flex items-center justify-between gap-2 lg:gap-6 h-16 px-3 sm:px-4 lg:px-10 max-w-360 mx-auto">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <NavLink to="/" className="press shrink-0 rounded-xl" aria-label="DustShield home">
            <BrandLogo size={38} decorative />
          </NavLink>
          <span className="hidden xl:block text-xl font-extrabold text-foreground tracking-tight">DustShield</span>
          <span className="hidden xl:block h-8 w-px bg-border" aria-hidden="true" />
          <CityPicker />
        </div>

        <div className="hidden md:block flex-1 max-w-xl">
          <QuickSearch variant="bar" shortcut />
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button onClick={toggle} className={`${iconButton} hidden sm:grid`} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} title={isDark ? 'Light mode' : 'Dark mode'}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={isDark ? 'sun' : 'moon'} initial={{ rotate: -90, scale: 0.5, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0.5, opacity: 0 }} transition={SPRING}>
                {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </motion.span>
            </AnimatePresence>
          </button>

          <div ref={alertRef} className="relative">
            <button onClick={toggleAlerts} className={iconButton} aria-label={`Alerts, ${unread.length} new`} aria-expanded={showAlerts}>
              <motion.span animate={unread.length ? { rotate: [0, -14, 12, -8, 6, 0] } : {}} transition={{ duration: 0.8, repeat: unread.length ? Infinity : 0, repeatDelay: 4 }}>
                <Bell className="h-5 w-5" />
              </motion.span>
              {unread.length > 0 && <span className="absolute top-1.5 right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread.length}</span>}
            </button>
            <AnimatePresence>
              {showAlerts && (
                <motion.div
                  className="z-50 fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 mt-2 sm:w-80 bg-popover border border-border rounded-3xl shadow-2xl overflow-hidden origin-top-right"
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={SPRING}
                >
                  <p className="p-4 border-b border-border text-sm font-bold text-foreground flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" aria-hidden="true" /> Alerts for {selectedCity.name}
                  </p>
                  <div className="max-h-72 overflow-y-auto divide-y divide-border">
                    {alerts.length === 0 ? (
                      <p className="p-6 text-center text-sm text-muted-foreground">{isIndiaOverview ? 'Choose a city to see local alerts.' : 'No active alerts.'}</p>
                    ) : alerts.map((alert) => (
                      <div key={alert.id} className="p-4 space-y-1">
                        <p className={`text-[11px] font-bold uppercase tracking-wide ${severityColor[alert.severity]}`}>{alert.severity}</p>
                        <p className="text-sm font-bold text-foreground">{alert.title}</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{alert.message}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Search on phones, plus the chip nav; both tuck away while scrolling down on small screens. */}
      <motion.div
        initial={false}
        animate={{ height: compact ? 0 : 'auto', opacity: compact ? 0 : 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 40 }}
        className="overflow-hidden lg:h-auto! lg:opacity-100!"
      >
        <div className="md:hidden px-3 sm:px-4 pb-2">
          <QuickSearch variant="bar" />
        </div>
        <ChipNav />
      </motion.div>
    </header>
  );
};

export default Header;
