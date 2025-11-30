import { Settings } from '../types';

interface SettingsCardProps {
  settings: Settings;
  onChange: (settings: Settings) => void;
}

export default function SettingsCard({ settings, onChange }: SettingsCardProps) {
  const handleChange = (value: string) => {
    onChange({ ...settings, departureTime: value });
  };

  return (
    <div className="bg-white w-full">
      <div className="border border-black rounded-lg p-4 flex flex-col gap-4">
        <div className="flex gap-2 items-center w-full">
          <label className="text-base font-semibold flex-1">Departure time</label>
          <input 
            type="time" 
            value={settings.departureTime}
            onChange={(e) => handleChange(e.target.value)}
            className="bg-hiking-gray border border-black rounded px-2 py-2 font-mono text-base w-[92px] flex items-center justify-end"
          />
        </div>
      </div>
    </div>
  );
}
