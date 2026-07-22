import React from 'react';

interface FetchingIndicatorProps {
  show: boolean;
}

/** Subtle top bar shown while cached data refreshes in the background. */
export const FetchingIndicator: React.FC<FetchingIndicatorProps> = ({ show }) => {
  if (!show) return null;
  return (
    <div className="fixed top-16 left-0 right-0 z-[60] h-0.5 bg-primary/20 overflow-hidden">
      <div className="h-full w-1/3 bg-primary animate-[shimmer_1s_ease-in-out_infinite]" />
    </div>
  );
};

export default FetchingIndicator;
