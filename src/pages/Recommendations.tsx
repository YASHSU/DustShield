import React from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { AqiBadge, CityDataGate, PageHeader, RefreshButton, SourceNote } from '../components/common';
import { useLocationContext } from '../context/LocationContext';
import { generateRecommendations } from '../utils/alerts';
import { Recommendation } from '../types';

const PRIORITY_STYLE: Record<Recommendation['priority'], string> = {
  'Do now': 'bg-[#E5262B] text-white',
  'Plan today': 'bg-[#F2D600] text-[#1C1900]',
  Routine: 'bg-muted text-foreground',
};

export const Recommendations: React.FC = () => {
  const { selectedCity } = useLocationContext();
  return (
    <div className="space-y-6">
      <CityDataGate>
        {({ air, weather, hourly, refetchAll, isFetching }) => {
          const items = generateRecommendations(selectedCity, air, weather, hourly);
          return (
            <>
              <PageHeader eyebrow="Action Plan" title={`What to do today in ${selectedCity.name}`} description="Practical steps based on current air quality, wind, humidity and the 24-hour forecast." actions={<RefreshButton onClick={refetchAll} busy={isFetching} />} />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">Current AQI <AqiBadge aqi={air.aqi} showValue /></div>
              <div className="grid md:grid-cols-2 gap-4">
                {items.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${PRIORITY_STYLE[item.priority]}`}>{item.priority}</span>
                        <span className="text-xs font-medium text-muted-foreground">{item.audience}</span>
                      </div>
                      <h2 className="text-lg font-semibold leading-snug">{item.title}</h2>
                      <p className="text-sm text-muted-foreground"><strong className="text-foreground">Why: </strong>{item.why}</p>
                      <p className="rounded-lg bg-muted p-3 text-sm"><strong>Action: </strong>{item.action}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <SourceNote>Rule-based guidance from current data. It does not replace medical advice or directions from local authorities.</SourceNote>
            </>
          );
        }}
      </CityDataGate>
    </div>
  );
};

export default Recommendations;
