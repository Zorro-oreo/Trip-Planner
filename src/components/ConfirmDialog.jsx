import Modal from './Modal.jsx';
import { btn, btnDanger } from '../utils/styles.js';

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
}) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="mb-6 text-slate-700 dark:text-slate-300">{message}</p>
      <div className="flex justify-end gap-2">
        <button type="button" className={btn} onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className={btnDanger} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
