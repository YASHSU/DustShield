import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Download, Moon, Sun, X } from 'lucide-react';
import { SPRING } from '../components/motionPresets';
import { IosInstallSteps } from '../components/pwa/AppBanners';
import { useTheme } from '../hooks/useTheme';
import { usePwaInstall } from '../hooks/usePwa';
import { NAV_GROUPS, TAB_ITEMS } from './navigation';

const MoreSheet: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { isDark, toggle } = useTheme();
  const { canPrompt, standalone, ios, install } = usePwaInstall();
  const [showIos, setShowIos] = useState(false);

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-1500 bg-black/50" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div
            role="dialog"
            aria-label="All pages"
            className="fixed inset-x-0 bottom-0 z-1600 max-h-[88vh] overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-popover px-4 pt-3 pb-[calc(var(--safe-bottom)+16px)] shadow-2xl lg:hidden"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 600) onClose(); }}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border" aria-hidden="true" />
            <div className="flex items-center justify-between">
              <p className="text-xl font-extrabold">Explore DustShield</p>
              <button onClick={onClose} className="press grid h-9 w-9 place-items-center rounded-full bg-muted cursor-pointer" aria-label="Close"><X className="h-4 w-4" /></button>
            </div>

            {NAV_GROUPS.map((group, gi) => (
              <section key={group.label} className="mt-5">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{group.label}</p>
                <div className="grid grid-cols-3 gap-2">
                  {group.items.map((item, i) => (
                    <motion.div key={item.path} initial={{ opacity: 0, y: 14, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...SPRING, delay: 0.04 + gi * 0.05 + i * 0.03 }}>
                      <NavLink to={item.path} end onClick={onClose} className={({ isActive }) => `press flex h-full flex-col items-center gap-2 rounded-2xl p-3 text-center ${isActive ? 'bg-primary text-primary-foreground' : 'bg-muted/70'}`}>
                        <item.icon className="h-6 w-6" aria-hidden="true" />
                        <span className="text-[12px] font-bold leading-tight">{item.name}</span>
                      </NavLink>
                    </motion.div>
                  ))}
                </div>
              </section>
            ))}

            <section className="mt-6 space-y-2">
              <button onClick={toggle} className="press flex w-full items-center gap-3 rounded-2xl bg-muted/70 p-4 text-left font-bold cursor-pointer">
                {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />} {isDark ? 'Light mode' : 'Dark mode'}
              </button>
              {standalone ? (
                <p className="flex items-center gap-3 rounded-2xl bg-muted/70 p-4 text-sm font-bold"><CheckCircle2 className="h-5 w-5 text-secondary" /> Installed as an app</p>
              ) : canPrompt ? (
                <button onClick={() => void install()} className="press flex w-full items-center gap-3 rounded-2xl bg-highlight p-4 text-left font-bold text-highlight-foreground cursor-pointer">
                  <Download className="h-5 w-5" /> Install DustShield app
                </button>
              ) : ios ? (
                <div className="rounded-2xl bg-muted/70 p-4">
                  <button onClick={() => setShowIos(!showIos)} className="flex w-full items-center gap-3 font-bold cursor-pointer"><Download className="h-5 w-5" /> Add DustShield to Home Screen</button>
                  {showIos && <div className="mt-3"><IosInstallSteps /></div>}
                </div>
              ) : null}
            </section>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
};

/** Bottom navigation for phones and tablets, like a native app. */
export const TabBar: React.FC = () => {
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const primary = TAB_ITEMS.filter((t) => t.path).map((t) => t.path);
  const activeIndex = TAB_ITEMS.findIndex((t) => (t.path ? t.path === pathname : !primary.includes(pathname)));

  useEffect(() => setMoreOpen(false), [pathname]);

  return (
    <>
      <nav aria-label="App" className="tabbar app-chrome fixed inset-x-0 bottom-0 z-1200 border-t border-border bg-background/90 backdrop-blur-xl lg:hidden print:hidden">
        <ul className="grid h-(--tabbar-h) grid-cols-5">
          {TAB_ITEMS.map((tab, i) => {
            const active = i === activeIndex || (tab.path == null && moreOpen);
            const content = (
              <>
                {active && <motion.span layoutId="tab-pill" className="absolute top-1.5 h-8 w-14 rounded-full bg-highlight/25" transition={SPRING} />}
                <motion.span animate={{ y: active ? -1 : 0, scale: active ? 1.08 : 1 }} transition={SPRING} className="relative">
                  <tab.icon className={`h-5.5 w-5.5 ${active ? 'text-foreground' : 'text-muted-foreground'}`} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                </motion.span>
                <span className={`relative text-[11px] ${active ? 'font-extrabold text-foreground' : 'font-semibold text-muted-foreground'}`}>{tab.name}</span>
              </>
            );
            const cls = 'press relative flex h-full w-full flex-col items-center justify-center gap-1 pt-1 cursor-pointer';
            return (
              <li key={tab.name}>
                {tab.path ? (
                  <NavLink to={tab.path} end className={cls} aria-current={active ? 'page' : undefined}>{content}</NavLink>
                ) : (
                  <button onClick={() => setMoreOpen(true)} className={cls} aria-label="More pages" aria-expanded={moreOpen}>{content}</button>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
};

export default TabBar;
