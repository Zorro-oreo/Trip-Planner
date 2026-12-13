import { useState } from 'react';
import Modal from './Modal.jsx';
import { CATEGORY_TAGS, formatDuration, formatMoney } from '../utils/helpers.js';
import { validateCard } from '../utils/validators.js';
import { btn, btnDanger, btnPrimary, input } from '../utils/styles.js';

const emptyForm = { title: '', notes: '', duration: '60', cost: '0', tags: [] };

function toForm(card) {
  if (!card) return emptyForm;
  return { ...card, duration: String(card.duration), cost: String(card.cost) };
}

function Field({ label, error, children }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <div className="mt-1">{children}</div>
      {error && <span className="mt-1 block text-xs text-red-700 dark:text-red-400">{error}</span>}
    </label>
  );
}

export default function ActivityDetailModal({ card, currency, onClose, onSave, onDelete }) {
  const [editing, setEditing] = useState(!card);
  const [form, setForm] = useState(() => toForm(card));
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const toggleTag = (tag) =>
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));

  const submit = (e) => {
    e.preventDefault();
    const found = validateCard(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSave({
      title: form.title.trim(),
      notes: form.notes.trim(),
      duration: Number(form.duration),
      cost: Number(form.cost),
      tags: form.tags,
    });
  };

  const cancelEdit = () => {
    setForm(toForm(card));
    setErrors({});
    setEditing(false);
  };

  if (!editing) {
    return (
      <Modal key="view" title={card.title} onClose={onClose}>
        <dl className="space-y-2 text-sm">
          <div>
            <dt className="font-medium">Notes</dt>
            <dd className="text-slate-700 dark:text-slate-300">{card.notes || 'No notes'}</dd>
          </div>
          <div>
            <dt className="font-medium">Duration</dt>
            <dd>{formatDuration(card.duration)}</dd>
          </div>
          <div>
            <dt className="font-medium">Estimated cost</dt>
            <dd>{formatMoney(card.cost, currency)}</dd>
          </div>
          <div>
            <dt className="font-medium">Tags</dt>
            <dd>{card.tags.join(', ') || 'None'}</dd>
          </div>
        </dl>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className={btnPrimary} onClick={() => setEditing(true)}>
            Edit
          </button>
          <button type="button" className={btn} onClick={onClose}>
            Close
          </button>
          <button type="button" className={btnDanger} onClick={() => onDelete(card.id)}>
            Delete
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal key="edit" title={card ? 'Edit activity' : 'New activity'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-3">
        <Field label="Title" error={errors.title}>
          <input
            name="title"
            aria-invalid={Boolean(errors.title)}
            className={input}
            value={form.title}
            onChange={set('title')}
          />
        </Field>
        <Field label="Notes" error={errors.notes}>
          <textarea
            name="notes"
            aria-invalid={Boolean(errors.notes)}
            className={input}
            rows={3}
            value={form.notes}
            onChange={set('notes')}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Duration (minutes)" error={errors.duration}>
            <input
              name="duration"
              aria-invalid={Boolean(errors.duration)}
              className={input}
              type="number"
              min="0"
              value={form.duration}
              onChange={set('duration')}
            />
          </Field>
          <Field label="Estimated cost (L.E.)" error={errors.cost}>
            <input
              name="cost"
              aria-invalid={Boolean(errors.cost)}
              className={input}
              type="number"
              min="0"
              step="0.01"
              value={form.cost}
              onChange={set('cost')}
            />
          </Field>
        </div>
        <fieldset>
          <legend className="text-sm font-medium">Tags</legend>
          <div className="mt-1 flex flex-wrap gap-3">
            {CATEGORY_TAGS.map((tag) => (
              <label key={tag} className="flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  name="tags"
                  value={tag}
                  checked={form.tags.includes(tag)}
                  onChange={() => toggleTag(tag)}
                />
                {tag}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btn} onClick={card ? cancelEdit : onClose}>
            Cancel
          </button>
          <button type="submit" className={btnPrimary}>
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}
