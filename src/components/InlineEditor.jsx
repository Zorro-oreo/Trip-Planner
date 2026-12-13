import { useEffect, useRef, useState } from 'react';
import { input } from '../utils/styles.js';

export default function InlineEditor({ value, onSave, label, validate, className = '' }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const buttonRef = useRef(null);
  const returnFocus = useRef(false);

  useEffect(() => {
    if (editing) inputRef.current.focus();
    else if (returnFocus.current) {
      returnFocus.current = false;
      buttonRef.current.focus();
    }
  }, [editing]);

  const start = () => {
    setDraft(value);
    setError(null);
    setEditing(true);
  };

  const commit = () => {
    const message = validate?.(draft);
    if (message) {
      setError(message);
      return;
    }
    if (draft.trim() !== value) onSave(draft.trim());
    setEditing(false);
  };

  if (!editing) {
    return (
      <button
        ref={buttonRef}
        type="button"
        onClick={start}
        aria-label={`${label}: ${value}. Click to edit`}
        className={`rounded px-1 text-left hover:bg-slate-200 dark:hover:bg-slate-700 ${className}`}
      >
        {value}
      </button>
    );
  }

  return (
    <div>
      <input
        ref={inputRef}
        name="inlineEdit"
        aria-label={label}
        aria-invalid={Boolean(error)}
        className={input}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== 'Escape') return;
          returnFocus.current = true;
          if (e.key === 'Enter') commit();
          else setEditing(false);
        }}
      />
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
