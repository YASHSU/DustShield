import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, MapPin, Search } from 'lucide-react';
import { INDIAN_CITIES } from '../../constants/indiaLocations';
import { useLocationContext } from '../../context/locationStore';
import { NAV_ITEMS } from '../../layout/navigation';
import { SPRING } from '../motionPresets';

const HINTS = ['“Delhi”', '“PM2.5”', '“dust simulator”', '“Raipur”', '“GRAP stages”', '“haulage window”', '“Mumbai”'];

/** Placeholder text that slides up to the next example every few seconds. */
const RotatingHint: React.FC = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % HINTS.length), 2400);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="relative inline-flex h-5 overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={SPRING} className="block whitespace-nowrap">
          {HINTS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export const QuickSearch: React.FC<{ variant?: 'icon' | 'bar'; shortcut?: boolean }> = ({ variant = 'icon', shortcut = false }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { selectCity } = useLocationContext();

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shortcut]);

  const q = query.toLowerCase().trim();
  const pages = useMemo(() => NAV_ITEMS.filter((p) => !q || `${p.name} ${p.description}`.toLowerCase().includes(q)), [q]);
  const cities = useMemo(() => (q ? INDIAN_CITIES.filter((c) => `${c.name} ${c.state}`.toLowerCase().includes(q)).slice(0, 6) : []), [q]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      {variant === 'bar' ? (
        <button onClick={() => setOpen(true)} aria-label="Search pages and cities" className="press group flex w-full items-center gap-2.5 h-11 rounded-2xl border border-border bg-muted/70 px-4 text-left text-sm text-muted-foreground hover:bg-muted cursor-pointer">
          <Search className="h-4.5 w-4.5 shrink-0 text-foreground" aria-hidden="true" />
          <span className="flex-1 truncate">Search <RotatingHint /></span>
          <kbd className="hidden md:inline rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold">Ctrl K</kbd>
        </button>
      ) : (
        <button onClick={() => setOpen(true)} aria-label="Search pages and cities" className="press p-2 rounded-full text-muted-foreground hover:bg-accent cursor-pointer">
          <Search className="h-5 w-5" />
        </button>
      )}
      {createPortal(<AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-2000 bg-black/50 backdrop-blur-[2px] p-3 sm:p-4 pt-[calc(var(--safe-top)+12px)] sm:pt-[12vh]" onMouseDown={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              role="dialog"
              aria-label="Search"
              className="mx-auto max-w-lg rounded-3xl border border-border bg-popover shadow-2xl overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
              initial={{ y: -24, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: -16, scale: 0.97, opacity: 0 }}
              transition={SPRING}
            >
              <div className="flex items-center gap-2 px-4 border-b border-border">
                <Search className="h-4.5 w-4.5 text-muted-foreground" aria-hidden="true" />
                <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pages or cities…" aria-label="Search pages or cities" className="h-14 w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none" />
                <button onClick={close} className="text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer">Cancel</button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-2">
                {cities.length > 0 && <p className="px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Cities</p>}
                {cities.map((c, i) => (
                  <motion.button key={c.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ ...SPRING, delay: i * 0.025 }} onClick={() => { selectCity(c.id); navigate('/'); close(); }} className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-accent cursor-pointer">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-muted"><MapPin className="h-4 w-4" aria-hidden="true" /></span>
                    <span className="text-sm font-semibold text-foreground">{c.name}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{c.state}</span>
                  </motion.button>
                ))}
                {pages.length > 0 && <p className="px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Pages</p>}
                {pages.map((p, i) => (
                  <motion.button key={p.path} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ ...SPRING, delay: i * 0.02 }} onClick={() => { navigate(p.path); close(); }} className="group w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-accent cursor-pointer">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-muted"><p.icon className="h-4 w-4" aria-hidden="true" /></span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-foreground">{p.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.description}</span>
                    </span>
                    <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                  </motion.button>
                ))}
                {!cities.length && !pages.length && <p className="px-3 py-6 text-center text-sm text-muted-foreground">No results found.</p>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </>
  );
};

export default QuickSearch;
