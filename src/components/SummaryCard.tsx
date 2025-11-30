import { RouteSummary } from '../types';
import { formatDuration, parseTime } from '../utils/calculations';

interface SummaryCardProps {
  summary: RouteSummary;
  onActualFinishChange: (time: string) => void;
  plannedDuration: number; // in minutes
  actualDuration?: number; // in minutes, calculated from segments
}

const formatDisplayTime = (time?: string) => {
  if (!time) return '--';
  const [h = '0', m = '00'] = time.split(':');
  const hours = h.padStart(2, '0');
  const minutes = m.padStart(2, '0');
  return `${hours}:${minutes}`;
};

export default function SummaryCard({ 
  summary, 
  onActualFinishChange,
  plannedDuration,
  actualDuration 
}: SummaryCardProps) {
  const normalizeDiff = (diff: number) => {
    if (diff < -720) return diff + 1440;
    if (diff > 720) return diff - 1440;
    return diff;
  };

  const plannedTime = formatDisplayTime(summary.plannedFinish);
  
  // Calculate margin
  let marginMinutes = 0;
  let marginLabel = '-';
  let marginClass = 'bg-hiking-gray text-black';
  
  if (summary.actualFinish && summary.plannedFinish) {
    const plannedMinutes = parseTime(summary.plannedFinish);
    const actualMinutes = parseTime(summary.actualFinish);
    marginMinutes = normalizeDiff(actualMinutes - plannedMinutes);
    const sign = marginMinutes > 0 ? '+' : marginMinutes < 0 ? '-' : '';
    marginLabel = `${sign}${formatDuration(Math.abs(marginMinutes))}`;
    
    if (marginMinutes > 0) {
      marginClass = 'bg-hiking-red-light border border-hiking-red-border text-black';
    } else if (marginMinutes < 0) {
      marginClass = 'bg-green-100 border border-green-500 text-black';
    }
  }

  return (
    <>
      <div className="bg-white w-full border border-black rounded-lg p-4 flex flex-col gap-4">
        <div className="border-b border-black pb-4">
          <h2 className="text-2xl font-semibold tracking-tight">Summary</h2>
        </div>

        <div className="flex flex-col gap-4">
          {/* Totals row */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium">Totals</label>
            <div className="flex gap-2 w-full">
              <div className="flex-1 bg-hiking-gray rounded px-2 py-2 flex items-center">
                <span className="font-mono text-base">{summary.totalDistance.toFixed(1)}km</span>
              </div>
              <div className="flex-1 bg-hiking-gray rounded px-2 py-2 flex items-center">
                <span className="font-mono text-base">+{Math.round(summary.totalAscent)}</span>
              </div>
              <div className="flex-1 bg-hiking-gray rounded px-2 py-2 flex items-center">
                <span className="font-mono text-base">-{Math.round(summary.totalDescent)}</span>
              </div>
            </div>
          </div>

          {/* Planned/Actual/Margin row */}
          <div className="flex gap-2 h-[84px]">
            {/* Planned column */}
            <div className="flex-1 flex flex-col gap-2 justify-center">
              <label className="text-xs font-medium h-3.5">Planned</label>
              <div className="flex flex-col gap-2">
                <div className="bg-hiking-gray px-2 py-1 rounded h-[27px] flex items-center">
                  <span className="font-mono text-base">{formatDuration(plannedDuration)}</span>
                </div>
                <div className="bg-hiking-gray px-2 py-1 rounded h-[27px] flex items-center">
                  <span className="font-mono text-base">{plannedTime}</span>
                </div>
              </div>
            </div>

            {/* Actual column */}
            <div className="flex-1 flex flex-col gap-2 justify-center">
              <label className="text-xs font-medium h-3.5">Actual</label>
              <div className="flex flex-col gap-2">
                <div className="bg-hiking-gray px-2 py-1 rounded h-[27px] flex items-center">
                  <span className="font-mono text-base">
                    {actualDuration ? formatDuration(actualDuration) : '--'}
                  </span>
                </div>
                <div className="bg-hiking-gray px-2 py-1 rounded h-[27px] flex items-center">
                  <input
                    type="time"
                    value={summary.actualFinish || ''}
                    onChange={(e) => onActualFinishChange(e.target.value)}
                    className="bg-transparent w-full font-mono text-base outline-none p-0"
                    placeholder="--"
                  />
                </div>
              </div>
            </div>

            {/* Margin column */}
            <div className="flex-1 flex flex-col gap-2 h-full">
              <label className="text-xs font-medium h-3.5">Margin</label>
              <div className={`px-2 py-1 rounded h-[27px] flex items-center ${marginClass}`}>
                <span className="font-mono text-base">{marginLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Explanation Box */}
      <div className="bg-neutral-900 border border-black rounded-lg p-4 w-full">
        <div className="font-mono text-[13px] leading-[1.5] text-white tracking-tight">
          <p className="mb-0">
            <span className="text-[#8c8c8c]">/* Base Naismith (hours) */</span>
            <br />
            <span>T</span>
            <sub>n</sub>
            <span> = (Distance_km ÷ </span>
            <span className="text-[#f3007b]">5</span>
            <span>) + (Ascent_m ÷ </span>
            <span className="text-[#f3007b]">600</span>
            <span>)</span>
          </p>
          <p className="mb-0">&nbsp;</p>
          <p className="mb-0 whitespace-pre-wrap">
            <span className="text-[#8c8c8c]">/* Langmuir adjustments for descent */</span>
            <br />
            <span>{'<'} </span>
            <span className="text-[#f3007b]">5</span>
            <span>°      → +</span>
            <span className="text-[#f3007b]">0</span>
          </p>
          <p className="mb-0 whitespace-pre-wrap">
            <span className="text-[#f3007b]">5</span>
            <span>–</span>
            <span className="text-[#f3007b]">12</span>
            <span>°    → - (descent_m / </span>
            <span className="text-[#f3007b]">1800</span>
            <span>)</span>
          </p>
          <p className="mb-0 whitespace-pre-wrap">
            <span>{'>'} </span>
            <span className="text-[#f3007b]">12</span>
            <span>°     → + (descent_m / </span>
            <span className="text-[#f3007b]">1800</span>
            <span>)</span>
          </p>
          <p className="mb-0">&nbsp;</p>
          <p>
            <span className="text-[#8c8c8c]">/* Final time */</span>
            <br />
            <span>T_total = T</span>
            <sub>n</sub>
            <span> + Langmuir_adjustment</span>
          </p>
        </div>
      </div>
    </>
  );
}

