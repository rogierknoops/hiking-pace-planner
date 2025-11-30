import { Segment } from '../types';

interface SegmentItemProps {
  segment: Segment;
  index: number;
  onChange: (segment: Segment) => void;
  onRemove: () => void;
}

export default function SegmentItem({ segment, index, onChange, onRemove }: SegmentItemProps) {
  const handleChange = (key: keyof Segment, value: string | number) => {
    onChange({ ...segment, [key]: value });
  };

  return (
    <div className="border border-black rounded p-4 flex flex-col gap-4 w-full bg-white">
      <div className="flex justify-between items-center border-b border-gray-200 pb-2">
        <h3 className="font-semibold text-base tracking-tight">Segment {index + 1}</h3>
        <button 
            onClick={onRemove}
            className="border border-black rounded px-2 py-1 text-xs font-mono hover:bg-gray-100"
        >
          Remove
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium">Label</label>
        <div className="bg-hiking-gray border border-black rounded p-2 w-full">
             <input 
                type="text"
                value={segment.label}
                onChange={(e) => handleChange('label', e.target.value)}
                className="bg-transparent w-full font-mono text-base outline-none"
                placeholder="e.g. Trailhead -> Ridge"
            />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium">Distance (km)</label>
        <div className="bg-hiking-gray border border-black rounded p-2 w-full">
            <input 
                type="number"
                step="0.1"
                min="0"
                value={segment.distance}
                onChange={(e) => handleChange('distance', parseFloat(e.target.value) || 0)}
                className="bg-transparent w-full font-mono text-base outline-none"
            />
        </div>
      </div>
      
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium">Ascent (m)</label>
        <div className="bg-hiking-gray border border-black rounded p-2 w-full">
            <input 
                type="number"
                step="1"
                min="0"
                value={segment.ascent}
                onChange={(e) => handleChange('ascent', parseFloat(e.target.value) || 0)}
                className="bg-transparent w-full font-mono text-base outline-none"
            />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium">Descent (m)</label>
        <div className="bg-hiking-gray border border-black rounded p-2 w-full">
            <input 
                type="number"
                step="1"
                min="0"
                value={segment.descent}
                onChange={(e) => handleChange('descent', parseFloat(e.target.value) || 0)}
                className="bg-transparent w-full font-mono text-base outline-none"
            />
        </div>
      </div>
    </div>
  );
}

