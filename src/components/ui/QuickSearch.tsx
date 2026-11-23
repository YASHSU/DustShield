import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import { INDIAN_CITIES } from '../../constants/indiaLocations';
import { useLocationContext } from '../../context/LocationContext';
import { NAV_ITEMS } from '../../layout/navigation';

export const QuickSearch: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { selectCity } = useLocationContext();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const q = query.toLowerCase().trim();
  const pages = useMemo(() => NAV_ITEMS.filter((p) => !q || `${p.name} ${p.description}`.toLowerCase().includes(q)), [q]);
  const cities = useMemo(() => (q ? INDIAN_CITIES.filter((c) => `${c.name} ${c.state}`.toLowerCase().includes(q)).slice(0, 6) : []), [q]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="Search pages and cities" title="Search (Ctrl+K)" className="p-2 rounded-full text-muted-foreground hover:bg-accent transition-colors cursor-pointer">
        <Search className="h-5 w-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-[2000] bg-black/50 p-4 pt-[12vh]" onMouseDown={close}>
          <div role="dialog" aria-label="Search" className="mx-auto max-w-lg rounded-2xl border border-border bg-popover shadow-2xl overflow-hidden" onMouseDown={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-4 border-b border-border">
              <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pages or cities…" aria-label="Search pages or cities" className="h-12 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-2">
              {cities.map((c) => (
                <button key={c.id} onClick={() => { selectCity(c.id); navigate('/'); close(); }} className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-accent cursor-pointer">
                  <MapPin className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <span className="text-sm font-medium text-foreground">{c.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{c.state}</span>
                </button>
              ))}
              {pages.map((p) => (
                <button key={p.path} onClick={() => { navigate(p.path); close(); }} className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-accent cursor-pointer">
                  <p.icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <span className="text-sm font-medium text-foreground">{p.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground hidden sm:block">{p.description}</span>
                </button>
              ))}
              {!cities.length && !pages.length && <p className="px-3 py-6 text-center text-sm text-muted-foreground">No results found.</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default QuickSearch;
