import React from 'react';

interface FetchingIndicatorProps {
  show: boolean;
}

/** Subtle top bar shown while cached data refreshes in the background. */
export const FetchingIndicator: React.FC<FetchingIndicatorProps> = ({ show }) => {
  if (!show) return null;
  return (
    <div className="fixed top-0 left-0 right-0 z-1300 h-1 bg-highlight/20 overflow-hidden" role="progressbar" aria-label="Refreshing data">
      <div className="h-full w-1/3 rounded-full bg-highlight animate-[shimmer_1s_ease-in-out_infinite]" />
    </div>
  );
};

export default FetchingIndicator;
