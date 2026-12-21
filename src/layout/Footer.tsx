import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Heart } from 'lucide-react';
import { BrandLogo } from '../components/common';
import { LOGO_FOOTER_SIZE } from '../constants/branding';
import { NAV_GROUPS } from './navigation';

const LINKEDIN_URL = 'https://www.linkedin.com/in/suyashchandrakar/';
const MEDIUM_URL = 'https://medium.com/@suyashchandrakar03';
const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/suyashchandrakar';

const LinkedInIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const MediumIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
  </svg>
);

export const Footer: React.FC = () => (
  <footer className="mt-8 rounded-t-4xl border-t border-border bg-card px-4 lg:px-10 py-10 shrink-0 print:hidden">
    <div className="max-w-360 mx-auto space-y-8">
      <div className="grid gap-8 md:grid-cols-[1.4fr_2.6fr]">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <BrandLogo size={LOGO_FOOTER_SIZE} decorative />
            <span className="text-xl font-extrabold text-foreground">DustShield</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
            Air quality, weather and dust planning for Indian cities. Values are modelled estimates, not official CPCB readings.
          </p>
          <div className="flex items-center gap-1">
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent"><LinkedInIcon className="h-4 w-4" /></a>
            <a href={MEDIUM_URL} target="_blank" rel="noopener noreferrer" aria-label="Medium profile" className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent"><MediumIcon className="h-4 w-4" /></a>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="text-sm font-extrabold text-foreground">{group.label}</p>
              <ul className="mt-2 space-y-1.5">
                {group.items.map((item) => (
                  <li key={item.path}><Link to={item.path} className="text-sm text-muted-foreground hover:text-foreground hover:underline">{item.name}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border pt-6">
        <p className="text-xs text-muted-foreground text-center sm:text-left">
          DustShield © 2026. Copyright belongs to <span className="font-medium text-foreground">Suyash Chandrakar</span>. All rights reserved.
        </p>
        <a href={BUY_ME_A_COFFEE_URL} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-xl border border-border px-3 py-2 hover:bg-accent transition-colors">
          <img src="/bmc-qr.png" alt="Buy Me a Coffee QR code" className="h-14 w-14 rounded-md object-contain bg-white p-0.5" />
          <span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground"><Heart className="h-3.5 w-3.5 text-red-500" aria-hidden="true" /> Support the project</span>
            <span className="flex items-center gap-1 text-sm font-semibold text-foreground">Buy Me a Coffee <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></span>
          </span>
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
