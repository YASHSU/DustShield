import React from 'react';
import { ExternalLink, Heart } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';
import { formatCoordinates } from '../constants/indiaLocations';
import { LOGO, LOGO_FOOTER_HEIGHT, LOGO_FOOTER_WIDTH } from '../constants/branding';

const LINKEDIN_URL = 'https://www.linkedin.com/in/suyashchandrakar/';
const MEDIUM_URL = 'https://medium.com/@suyashchandrakar03';
const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/suyashchandrakar';

const LinkedInIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h22.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const MediumIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
  </svg>
);

export const Footer: React.FC = () => {
  const { selectedCity, isIndiaOverview } = useLocationContext();

  const locationLabel = isIndiaOverview
    ? 'India — National Coverage'
    : `${selectedCity.name}, ${selectedCity.state}`;

  const coords = isIndiaOverview
    ? formatCoordinates(22.5937, 78.9629)
    : formatCoordinates(selectedCity.latitude, selectedCity.longitude);

  return (
    <footer className="border-t border-gray-100 dark:border-border bg-gray-50 dark:bg-[#0A0F1D]/60 py-4 px-6 lg:px-10 shrink-0">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span>
              Region: <span className="text-gray-700 dark:text-foreground font-medium">{locationLabel}</span>
            </span>
            <span className="hidden sm:inline text-gray-300 dark:text-white/10">|</span>
            <span>
              Lat/Lng: <span className="text-gray-700 dark:text-foreground font-medium">{coords}</span>
            </span>
            <span className="hidden sm:inline text-gray-300 dark:text-white/10">|</span>
            <span>
              Status: <span className="text-emerald-600 dark:text-emerald-400 font-semibold">CPCB Compliant</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-[#0A66C2] hover:bg-accent transition-colors"
              title="Suyash Chandrakar on LinkedIn"
              aria-label="LinkedIn profile"
            >
              <LinkedInIcon className="h-4 w-4" />
            </a>
            <a
              href={MEDIUM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              title="Suyash Chandrakar on Medium"
              aria-label="Medium profile"
            >
              <MediumIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Support / Donate */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border pt-4">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <img
              src={LOGO.src}
              alt=""
              width={LOGO.width}
              height={LOGO.height}
              className="object-contain opacity-90 hidden sm:block shrink-0"
              style={{ height: LOGO_FOOTER_HEIGHT, width: LOGO_FOOTER_WIDTH }}
              aria-hidden="true"
            />
            <div>
              <span>DustShield © 2026. Copyright belongs to </span>
              <span className="text-gray-700 dark:text-foreground font-medium">Suyash Chandrakar</span>
              <span>. All rights reserved.</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500/20" aria-hidden="true" />
              <span>Made with love — support the project</span>
            </div>
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-border bg-card/60 px-3 py-2 hover:border-primary/30 hover:bg-accent transition-colors"
              title="Buy Me a Coffee — Suyash Chandrakar"
            >
              <img
                src="/bmc-qr.png"
                alt="Buy Me a Coffee QR code"
                className="h-14 w-14 rounded-md object-contain bg-white p-0.5"
              />
              <div className="flex flex-col items-start gap-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Donate via QR
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                  Buy Me a Coffee
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </span>
              </div>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
