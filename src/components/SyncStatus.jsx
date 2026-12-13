import { useState } from 'react';
import { useTrip } from '../context/tripContext.js';
import { setServerMode } from '../mocks/serverMode.js';
import { input } from '../utils/styles.js';

export default function SyncStatus() {
  const { online, pendingCount } = useTrip();
  const [mode, setMode] = useState('normal');

  let text = 'All changes synced';
  if (!online) text = `Offline · ${pendingCount} change${pendingCount === 1 ? '' : 's'} waiting`;
  else if (pendingCount > 0)
    text = `Syncing ${pendingCount} change${pendingCount === 1 ? '' : 's'}…`;

  return (
    <div className="flex items-center gap-3 text-sm">
      <p role="status" className="flex items-center gap-1">
        <span
          aria-hidden="true"
          className={`inline-block h-2 w-2 rounded-full ${!online ? 'bg-slate-500' : pendingCount ? 'bg-amber-500' : 'bg-green-600'}`}
        />
        {text}
      </p>
      <label className="flex items-center gap-2">
        Server
        <select
          name="serverMode"
          className={`${input} w-auto!`}
          value={mode}
          onChange={(e) => {
            setMode(e.target.value);
            setServerMode(e.target.value);
          }}
        >
          <option value="normal">Normal</option>
          <option value="fail">Fail (500)</option>
          <option value="conflict">Conflict (409)</option>
        </select>
      </label>
    </div>
  );
}
