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

  const [actualFinish, setActualFinish] = useState<string>('21:45');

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
  
  // Calculate actual duration from actualFinish or segments
  const actualDuration = useMemo(() => {
    if (actualFinish) {
      // If actual finish is set, calculate duration from departure
      const actualFinishMinutes = parseTime(actualFinish);
      return actualFinishMinutes - departureMinutes;
    }
    
    // Otherwise, find the last segment with an actualTime
    let lastActualTime: string | undefined;
    for (let i = segments.length - 1; i >= 0; i--) {
      if (segments[i].actualTime) {
        lastActualTime = segments[i].actualTime;
        break;
      }
    }
    
    if (!lastActualTime) return undefined;
    
    const actualMinutes = parseTime(lastActualTime);
    // Actual duration = time from departure to last logged actual time
    return actualMinutes - departureMinutes;
  }, [segments, departureMinutes, actualFinish]);
  
  const actualFinishMinutes = parseTime(actualFinish);
  // Calculate margin if actual finish is set
  // If the day wraps around (e.g. planned 23:00, actual 01:00), simple subtraction might fail.
  // But simple subtraction is standard for MVP. 
  // We handle day wrap in display logic slightly by using modulo 24h for display, but here we operate on absolute minutes from start of day 0? 
  // If actual < planned (e.g. 01:00 < 23:00), it might mean next day. 
  // Let's assume same day for simplicity unless difference is huge negative.
  let margin = actualFinish ? actualFinishMinutes - plannedFinishMinutes : 0;
  
  // Simple heuristic for day wrap: if margin is < -12 hours, assume it's next day (+24h)
  if (margin < -720) margin += 1440;
  // If margin is > 12 hours, maybe it was previous day? Unlikely for hiking finish.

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
                actualFinish,
                margin
            }}
            onActualFinishChange={setActualFinish}
            plannedDuration={totalDuration}
            actualDuration={actualDuration}
        />
      </div>
    </div>
  );
}

