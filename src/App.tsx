import { useState, useMemo } from 'react';
import Header from './components/Header';
import SettingsCard from './components/SettingsCard';
import SegmentsSection from './components/SegmentsSection';
import SummaryCard from './components/SummaryCard';
import { Settings, Segment } from './types';
import { calculateDurationMinutes, parseTime, formatTime } from './utils/calculations';

export default function App() {
  const [settings, setSettings] = useState<Settings>({
    departureTime: '10:21',
    flatSpeed: 4.5,
    ascentSpeed: 600, // Adjusted default to reasonable hiking value
    descentSpeed: 1000, // Adjusted default
    restPercentage: 10
  });

  const [segments, setSegments] = useState<Segment[]>([
    {
      id: '1',
      label: 'Trailhead → Ridge',
      distance: 4.5,
      ascent: 380,
      descent: 0
    }
  ]);

  // Calculations
  const { totalDistance, totalAscent, totalDescent, totalDuration } = useMemo(() => {
    let dist = 0;
    let asc = 0;
    let desc = 0;
    let duration = 0;

    segments.forEach(seg => {
      dist += seg.distance;
      asc += seg.ascent;
      desc += seg.descent;
      
      duration += calculateDurationMinutes(
        seg.distance,
        seg.ascent,
        seg.descent,
        settings.flatSpeed,
        settings.ascentSpeed,
        settings.descentSpeed,
        settings.restPercentage
      );
    });

    return { totalDistance: dist, totalAscent: asc, totalDescent: desc, totalDuration: duration };
  }, [segments, settings]);

  const departureMinutes = parseTime(settings.departureTime);
  const plannedFinishMinutes = departureMinutes + totalDuration;
  const plannedFinish = formatTime(plannedFinishMinutes);
  
  // Calculate actualFinish and actualDuration from last segment with actualTime
  const { actualFinish, actualDuration } = useMemo(() => {
    // Find the last segment with an actualTime
    let lastActualTime: string | undefined;
    for (let i = segments.length - 1; i >= 0; i--) {
      if (segments[i].actualTime) {
        lastActualTime = segments[i].actualTime;
        break;
      }
    }
    
    if (!lastActualTime) {
      return { actualFinish: undefined, actualDuration: undefined };
    }
    
    const actualMinutes = parseTime(lastActualTime);
    const actualDuration = actualMinutes - departureMinutes;
    
    return {
      actualFinish: lastActualTime,
      actualDuration
    };
  }, [segments, departureMinutes]);
  
  // Calculate margin if actual finish is set
  let margin = 0;
  if (actualFinish && plannedFinish) {
    const actualFinishMinutes = parseTime(actualFinish);
    const plannedFinishMinutes = parseTime(plannedFinish);
    margin = actualFinishMinutes - plannedFinishMinutes;
    
    // Simple heuristic for day wrap: if margin is < -12 hours, assume it's next day (+24h)
    if (margin < -720) margin += 1440;
  }

  return (
    <div className="min-h-screen bg-white flex justify-center p-4 md:p-8 font-sans">
      <div className="w-full max-w-[390px] flex flex-col gap-6">
        <Header />
        <SettingsCard settings={settings} onChange={setSettings} />
        <SegmentsSection segments={segments} onChange={setSegments} settings={settings} />
        <SummaryCard 
            summary={{
                totalDistance,
                totalAscent,
                totalDescent,
                plannedFinish,
                actualFinish: actualFinish || '',
                margin
            }}
            plannedDuration={totalDuration}
            actualDuration={actualDuration}
        />
      </div>
    </div>
  );
}

