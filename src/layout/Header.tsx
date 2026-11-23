import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AlertCircle, Bell, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { getStoredTheme, setStoredTheme } from '../utils/theme';
import { generateRegionalAlerts } from '../utils/alerts';
import CityPicker from '../components/ui/CityPicker';
import QuickSearch from '../components/ui/QuickSearch';
import { BrandLogo } from '../components/common';
import { LOGO_HEADER_SIZE } from '../constants/branding';
import { useLocationContext } from '../context/LocationContext';
import { useEnvironmentalData } from '../hooks/useEnvironmentalData';
import { NAV_GROUPS } from './navigation';

const iconButton = 'p-2 rounded-full text-muted-foreground hover:bg-accent transition-colors cursor-pointer relative';
const severityColor = { critical: 'text-red-600 dark:text-red-400', high: 'text-orange-600 dark:text-orange-400', medium: 'text-yellow-700 dark:text-yellow-400' };

export const Header: React.FC = () => {
  const location = useLocation();
  const { selectedCity, isIndiaOverview } = useLocationContext();
  const { air, weather } = useEnvironmentalData();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [isDark, setIsDark] = useState(() => getStoredTheme() === 'dark');
  const navRef = useRef<HTMLElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  const alerts = useMemo(
    () => (isIndiaOverview ? [] : generateRegionalAlerts(selectedCity, air, weather)),
    [isIndiaOverview, selectedCity, air, weather],
  );
  const unread = alerts.filter((a) => !seen.includes(`${selectedCity.id}:${a.id}`));

  useEffect(() => {
    setStoredTheme(isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setShowAlerts(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
      if (alertRef.current && !alertRef.current.contains(e.target as Node)) setShowAlerts(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setShowAlerts(false);
        setMobileOpen(false);
      }
    };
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
    <header className="sticky top-0 z-[1100] bg-card border-b border-border shrink-0 print:hidden">
      <div className="flex items-center justify-between gap-2 h-16 px-4 lg:px-10 max-w-[1440px] mx-auto">
        <NavLink to="/" className="flex items-center gap-2.5 shrink-0 rounded-lg" aria-label="DustShield home">
          <BrandLogo size={LOGO_HEADER_SIZE} decorative />
          <span className="hidden min-[420px]:block text-xl font-bold text-foreground tracking-tight">DustShield</span>
        </NavLink>

        <nav ref={navRef} aria-label="Main" className="hidden lg:flex items-center gap-1">
          {NAV_GROUPS.map((group) => {
            const active = group.items.some((item) => item.path === location.pathname);
            const isOpen = openMenu === group.label;
            return (
              <div key={group.label} className="relative">
                <button
                  onClick={() => setOpenMenu(isOpen ? null : group.label)}
                  aria-expanded={isOpen}
                  className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${active || isOpen ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-accent'}`}
                >
                  {group.label}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="nav-dropdown absolute top-full left-0 mt-2 w-80 bg-popover rounded-2xl shadow-xl border border-border p-2">
                    {group.items.map((item) => (
                      <NavLink key={item.path} to={item.path} end onClick={() => setOpenMenu(null)} className={({ isActive }) => `flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${isActive ? 'bg-accent' : 'hover:bg-accent'}`}>
                        <item.icon className="h-5 w-5 mt-0.5 text-muted-foreground shrink-0" aria-hidden="true" />
                        <span>
                          <span className="block text-sm font-semibold text-foreground">{item.name}</span>
                          <span className="block text-xs text-muted-foreground">{item.description}</span>
                        </span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <CityPicker />
          <QuickSearch />
          <button onClick={() => setIsDark(!isDark)} className={`${iconButton} hidden min-[380px]:block`} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} title={isDark ? 'Light mode' : 'Dark mode'}>
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <div ref={alertRef} className="relative">
            <button onClick={toggleAlerts} className={iconButton} aria-label={`Alerts, ${unread.length} new`} aria-expanded={showAlerts}>
              <Bell className="h-5 w-5" />
              {unread.length > 0 && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-600" />}
            </button>
            {showAlerts && (
              <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 mt-3 sm:w-80 bg-popover border border-border rounded-2xl shadow-xl overflow-hidden nav-dropdown">
                <p className="p-4 border-b border-border text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" /> Alerts for {selectedCity.name}
                </p>
                <div className="max-h-72 overflow-y-auto divide-y divide-border">
                  {alerts.length === 0 ? (
                    <p className="p-6 text-center text-sm text-muted-foreground">{isIndiaOverview ? 'Choose a city to see local alerts.' : 'No active alerts.'}</p>
                  ) : alerts.map((alert) => (
                    <div key={alert.id} className="p-4 space-y-1">
                      <p className={`text-[11px] font-bold uppercase tracking-wide ${severityColor[alert.severity]}`}>{alert.severity}</p>
                      <p className="text-sm font-semibold text-foreground">{alert.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{alert.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className={`${iconButton} lg:hidden`} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label="Mobile" className="lg:hidden border-t border-border bg-card max-h-[calc(100vh-4rem)] overflow-y-auto px-4 py-3 grid sm:grid-cols-2 gap-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{group.label}</p>
              {group.items.map((item) => (
                <NavLink key={item.path} to={item.path} end className={({ isActive }) => `flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm font-medium text-foreground ${isActive ? 'bg-accent' : 'hover:bg-accent'}`}>
                  <item.icon className="h-4.5 w-4.5 text-muted-foreground" aria-hidden="true" /> {item.name}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
