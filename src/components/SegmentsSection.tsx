import { useMemo, useState } from 'react';
import { Segment, Settings } from '../types';
import SegmentItem from './SegmentItem';
import { calculateDurationMinutes, parseTime, formatTime, formatDuration } from '../utils/calculations';
import { Clock, Edit2, X } from 'lucide-react';

interface SegmentsSectionProps {
  segments: Segment[];
  onChange: (segments: Segment[]) => void;
  settings: Settings;
}

const formatDisplayTime = (time?: string) => {
  if (!time) return '--';
  const [h = '0', m = '00'] = time.split(':');
  const hours = h.padStart(2, '0');
  const minutes = m.padStart(2, '0');
  return `${hours}:${minutes}`;
};

const getCurrentTimeString = () => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
};

const normalizeDiff = (diff: number) => {
  if (diff < -720) return diff + 1440;
  if (diff > 720) return diff - 1440;
  return diff;
};

const calculateAverageGrade = (distance: number, ascent: number, descent: number): number => {
  if (!distance || distance === 0) return 0;
  // Grade = (elevation change in m / horizontal distance in m) × 100
  // Use net elevation change: ascent - descent
  // distance is in km, so convert to m: distance × 1000
  // Grade = ((ascent - descent) / (distance × 1000)) × 100 = ((ascent - descent) / distance) / 10
  const elevationChange = ascent - descent;
  return (elevationChange / distance) / 10;
};

const calculateAverageGradeDegrees = (distance: number, ascent: number, descent: number): number => {
  const gradePercent = calculateAverageGrade(distance, ascent, descent);
  // Convert grade percentage to degrees: degrees = arctan(grade% / 100) × (180 / π)
  const gradeDecimal = gradePercent / 100;
  const degrees = Math.atan(gradeDecimal) * (180 / Math.PI);
  return degrees;
};

export default function SegmentsSection({ segments, onChange, settings }: SegmentsSectionProps) {
  const [isEditing, setIsEditing] = useState(true);
  const [adjustingIndex, setAdjustingIndex] = useState<number | null>(null);
  const [adjustTime, setAdjustTime] = useState('');

  const handleSegmentChange = (index: number, updatedSegment: Segment) => {
    const newSegments = [...segments];
    newSegments[index] = updatedSegment;
    onChange(newSegments);
  };

  const handleRemove = (index: number) => {
    onChange(segments.filter((_, i) => i !== index));
  };

  const handleAdd = () => {
    onChange([
      ...segments,
      {
        id: crypto.randomUUID(),
        label: '',
        distance: 0,
        ascent: 0,
        descent: 0,
        actualTime: '',
      },
    ]);
  };

  const handleReset = () => {
    onChange([
      {
        id: crypto.randomUUID(),
        label: '',
        distance: 0,
        ascent: 0,
        descent: 0,
        actualTime: '',
      },
    ]);
  };

  const handleLog = (index: number) => {
    const current = segments[index];
    if (!current) return;
    handleSegmentChange(index, { ...current, actualTime: getCurrentTimeString() });
  };

  const handleClearActualTime = (index: number) => {
    const current = segments[index];
    if (!current) return;
    handleSegmentChange(index, { ...current, actualTime: '' });
  };

  const handleStartAdjust = (index: number) => {
    const current = segments[index];
    if (!current) return;
    setAdjustTime(current.actualTime || '');
    setAdjustingIndex(index);
  };

  const handleSaveAdjust = (index: number) => {
    const current = segments[index];
    if (!current) return;
    handleSegmentChange(index, { ...current, actualTime: adjustTime });
    setAdjustingIndex(null);
    setAdjustTime('');
  };

  const handleCancelAdjust = () => {
    setAdjustingIndex(null);
    setAdjustTime('');
  };

  const plannedSummaries = useMemo(() => {
    const departure = parseTime(settings.departureTime);
    let cumulativeMinutes = departure;
    let cumulativeDistance = 0;

    return segments.map((segment) => {
      const durationMinutes = calculateDurationMinutes(
        segment.distance,
        segment.ascent,
        segment.descent,
        settings.flatSpeed,
        settings.ascentSpeed,
        settings.descentSpeed,
        settings.restPercentage
      );
      cumulativeMinutes += durationMinutes;
      cumulativeDistance += segment.distance;

      return {
        plannedMinutes: cumulativeMinutes,
        plannedTime: formatTime(cumulativeMinutes),
        cumulativeDistance,
      };
    });
  }, [segments, settings]);

  const getMarginInfo = (segment: Segment, plannedMinutes?: number, durationMinutes?: number) => {
    if (!plannedMinutes || !segment.actualTime || !durationMinutes) {
      return {
        durationLabel: '-',
        timeLabel: '-',
        marginLabel: '-',
        className: 'bg-hiking-gray text-black',
      };
    }
    const actualMinutes = parseTime(segment.actualTime);
    const actualDuration = actualMinutes - (plannedMinutes - durationMinutes);
    let diff = normalizeDiff(actualMinutes - plannedMinutes);
    const sign = diff > 0 ? '+' : diff < 0 ? '-' : '';
    const marginLabel = `${sign}${formatDuration(Math.abs(diff))}`;

    let className = 'bg-hiking-gray text-black';
    if (diff > 0) {
      className = 'bg-hiking-red-light border border-hiking-red-border text-black';
    } else if (diff < 0) {
      className = 'bg-green-100 border border-green-500 text-black';
    }

    return {
      durationLabel: formatDuration(actualDuration),
      timeLabel: formatDisplayTime(segment.actualTime),
      marginLabel,
      className,
    };
  };

  return (
    <div className="relative w-full border border-black rounded-lg p-4 bg-white">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold tracking-tight">Segments</h2>
        {isEditing ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="border border-black px-2 py-1 rounded text-xs font-mono hover:bg-gray-100"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="bg-black text-white px-2 py-1 rounded text-xs font-mono hover:opacity-80"
            >
              Confirm
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="border border-black px-2 py-1 rounded text-xs font-mono hover:bg-gray-100"
          >
            Edit
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="flex flex-col gap-4">
          {segments.map((seg, i) => (
            <SegmentItem
              key={seg.id}
              segment={seg}
              index={i}
              onChange={(updated) => handleSegmentChange(i, updated)}
              onRemove={() => handleRemove(i)}
            />
          ))}

          <button
            onClick={handleAdd}
            type="button"
            className="border border-dashed border-black rounded p-2 text-xs font-mono w-full flex justify-center items-center hover:bg-gray-50"
          >
            Add segment
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {segments.map((segment, index) => {
            const summary = plannedSummaries[index];
            const durationMinutes = calculateDurationMinutes(
              segment.distance,
              segment.ascent,
              segment.descent,
              settings.flatSpeed,
              settings.ascentSpeed,
              settings.descentSpeed,
              settings.restPercentage
            );
            const marginInfo = getMarginInfo(segment, summary?.plannedMinutes, durationMinutes);
            
            return (
              <div key={segment.id} className="border border-black rounded p-4 flex flex-col gap-4">
                {/* Segment title and stats */}
                <div className="flex flex-col gap-1.5">
                  <p className="font-semibold text-base truncate">
                    {segment.label || `Segment ${index + 1}`}
                  </p>
                  <div className="flex gap-2 text-[10px] font-mono text-black">
                    <p>{segment.distance.toFixed(1)}km</p>
                    <p>{`{ ${summary?.cumulativeDistance.toFixed(1) ?? segment.distance.toFixed(1)}km }`}</p>
                    <p>+{Math.round(segment.ascent)}m</p>
                    <p>-{Math.round(segment.descent)}m</p>
                    <p>{Math.round(calculateAverageGradeDegrees(segment.distance, segment.ascent, segment.descent))}°</p>
                  </div>
                </div>

                {/* Time columns */}
                <div className="flex gap-2">
                  {/* Planned column */}
                  <div className="flex flex-col gap-2 flex-1">
                    <p className="text-xs font-medium h-3.5">Planned</p>
                    <div className="flex flex-col gap-2">
                      <div className="bg-hiking-gray px-2 py-1 rounded h-[27px] flex items-center">
                        <span className="font-mono text-base">{formatDuration(durationMinutes)}</span>
                      </div>
                      <div className="bg-hiking-gray px-2 py-1 rounded h-[27px] flex items-center">
                        <span className="font-mono text-base">
                          {summary ? formatDisplayTime(summary.plannedTime) : '--'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actual column */}
                  <div className="flex flex-col gap-2 flex-1">
                    <p className="text-xs font-medium h-3.5">Actual</p>
                    <div className="flex flex-col gap-2">
                      <div className="bg-hiking-gray px-2 py-1 rounded h-[27px] flex items-center">
                        <span className="font-mono text-base">{marginInfo.durationLabel}</span>
                      </div>
                      {adjustingIndex === index ? (
                        <input
                          type="time"
                          value={adjustTime}
                          onChange={(e) => setAdjustTime(e.target.value)}
                          className="bg-hiking-gray border border-black px-2 py-1 rounded h-[27px] font-mono text-base w-full"
                          autoFocus
                        />
                      ) : (
                        <div className="bg-hiking-gray px-2 py-1 rounded h-[27px] flex items-center">
                          <span className="font-mono text-base">{marginInfo.timeLabel}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Margin column */}
                  <div className="flex flex-col gap-2 flex-1">
                    <p className="text-xs font-medium h-3.5">Margin</p>
                    <div className={`px-2 py-1 rounded h-[27px] flex items-center ${marginInfo.className}`}>
                      <span className="font-mono text-base">{marginInfo.marginLabel}</span>
                    </div>
                    <div className="flex gap-2 items-center h-[27px]">
                      {adjustingIndex === index ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSaveAdjust(index)}
                            className="bg-black text-white text-xs font-mono px-2 py-1 rounded hover:opacity-80"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelAdjust}
                            className="border border-black text-xs font-mono px-2 py-1 rounded hover:bg-gray-100"
                          >
                            Cancel
                          </button>
                        </>
                      ) : segment.actualTime ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartAdjust(index)}
                            className="p-1 hover:bg-gray-100 rounded"
                            aria-label="Adjust"
                          >
                            <Edit2 className="w-6 h-6" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleClearActualTime(index)}
                            className="p-1 hover:bg-gray-100 rounded"
                            aria-label="Clear"
                          >
                            <X className="w-6 h-6" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleLog(index)}
                          className="p-1 hover:bg-gray-100 rounded"
                          aria-label="Log time"
                        >
                          <Clock className="w-6 h-6" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

