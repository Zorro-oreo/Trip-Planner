import Modal from './Modal.jsx';
import { formatDuration, formatMoney } from '../utils/helpers.js';
import { btn, btnPrimary } from '../utils/styles.js';

const FIELDS = [
  { key: 'title', label: 'Title', show: (c) => c.title },
  { key: 'notes', label: 'Notes', show: (c) => c.notes || '—' },
  { key: 'duration', label: 'Duration', show: (c) => formatDuration(c.duration) },
  { key: 'cost', label: 'Cost', show: (c, currency) => formatMoney(c.cost, currency) },
  { key: 'tags', label: 'Tags', show: (c) => c.tags.join(', ') || '—' },
  { key: 'dayId', label: 'Day', show: (c, _currency, days) => days[c.dayId]?.title ?? '—' },
];

export default function ConflictModal({
  conflict,
  days,
  currency,
  onKeepMine,
  onUseServer,
  onClose,
}) {
  const mine = conflict.data;
  const server = conflict.server;

  return (
    <Modal title="Sync conflict" onClose={onClose} size="max-w-2xl">
      <p className="mb-4 text-sm text-slate-700 dark:text-slate-300">
        This activity was changed on the server while you were editing it. Choose which version to
        keep. Changed fields are highlighted.
      </p>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Your version compared with the server version</caption>
        <thead>
          <tr className="border-b border-slate-300 dark:border-slate-600">
            <th scope="col" className="py-2 pr-2">
              Field
            </th>
            <th scope="col" className="py-2 pr-2">
              Your version
            </th>
            <th scope="col" className="py-2">
              Server version
            </th>
          </tr>
        </thead>
        <tbody>
          {FIELDS.map((f) => {
            const a = f.show(mine, currency, days);
            const b = f.show(server, currency, days);
            const changed = a !== b;
            return (
              <tr
                key={f.key}
                className={`border-b border-slate-200 dark:border-slate-700 ${changed ? 'bg-amber-100 dark:bg-amber-900/40' : ''}`}
              >
                <th scope="row" className="py-2 pr-2 font-medium">
                  {f.label}
                  {changed && <span className="ml-1 text-xs font-semibold">(changed)</span>}
                </th>
                <td className="py-2 pr-2">{a}</td>
                <td className="py-2">{b}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className={btnPrimary} onClick={onKeepMine}>
          Keep My Version
        </button>
        <button type="button" className={btn} onClick={onUseServer}>
          Use Server Version
        </button>
      </div>
    </Modal>
  );
}
