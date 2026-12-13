import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useState } from 'react';
import DayColumn from './DayColumn.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { useTrip } from '../context/tripContext.js';

const ActivityDetailModal = lazy(() => import('./ActivityDetailModal.jsx'));
const ConflictModal = lazy(() => import('./ConflictModal.jsx'));

function ModalFallback({ label }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50">
      <p role="status" className="rounded-lg bg-white px-4 py-3 text-sm shadow dark:bg-slate-800">
        Loading {label}…
      </p>
    </div>
  );
}

function describeMove(data, cardId) {
  const card = data.cards[cardId];
  if (!card) return '';
  const day = data.days[card.dayId];
  const position = day.cardIds.indexOf(cardId) + 1;
  return `${card.title} moved to ${day.title}, position ${position} of ${day.cardIds.length}.`;
}

function BoardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading itinerary" className="flex gap-4">
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="h-80 w-72 shrink-0 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
        />
      ))}
    </div>
  );
}

export default function ItineraryBoard({ currency, showArchived, filters }) {
  const { hydrated, data, dispatch, actions, notify, conflict, resolveConflict } = useTrip();
  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [moved, setMoved] = useState(null);
  const deferredFilters = useDeferredValue(filters);

  const openCard = useCallback((cardId) => setModal({ cardId }), []);
  const addCard = useCallback((dayId) => setModal({ dayId }), []);

  const deleteCard = useCallback(
    (cardId) =>
      setConfirm({
        title: 'Delete activity?',
        message: 'This activity will be removed. You can undo with Ctrl+Z.',
        confirmLabel: 'Delete',
        onConfirm: () => {
          dispatch(actions.deleteCard(cardId));
          setModal(null);
          notify('Activity deleted');
        },
      }),
    [dispatch, actions, notify],
  );

  const renameDay = useCallback(
    (dayId, title) => dispatch(actions.renameDay(dayId, title)),
    [dispatch, actions],
  );

  const archiveDay = useCallback(
    (dayId, archived) => {
      if (!archived) {
        dispatch(actions.setDayArchived(dayId, false));
        return;
      }
      setConfirm({
        title: 'Archive day?',
        message: 'The day and its activities will be hidden and left out of the trip totals.',
        confirmLabel: 'Archive',
        onConfirm: () => {
          dispatch(actions.setDayArchived(dayId, true));
          notify('Day archived');
        },
      });
    },
    [dispatch, actions, notify],
  );

  const moveCard = useCallback(
    (cardId, toDayId, beforeId) => {
      dispatch(actions.moveCard(cardId, toDayId, beforeId));
      setMoved({ cardId, keyboard: false });
    },
    [dispatch, actions],
  );

  const moveBy = useCallback(
    (cardId, direction) => {
      dispatch(actions.moveCardBy(cardId, direction));
      setMoved({ cardId, keyboard: true });
    },
    [dispatch, actions],
  );

  useEffect(() => {
    if (!moved?.keyboard) return;
    document.querySelector(`[data-card-id="${moved.cardId}"] button`)?.focus();
  }, [moved]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (modal || confirm || conflict) return;
      if (e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      if (key === 'n' && (mod || e.altKey)) {
        const firstOpenDay = data.dayOrder.find((id) => !data.days[id].archived);
        if (!firstOpenDay) return;
        e.preventDefault();
        setModal({ dayId: firstOpenDay });
      } else if (mod && key === 'z' && !e.shiftKey) {
        e.preventDefault();
        dispatch(actions.undo());
      } else if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) {
        e.preventDefault();
        dispatch(actions.redo());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, confirm, conflict, data, dispatch, actions]);

  const saveCard = (fields) => {
    if (modal.cardId) dispatch(actions.updateCard(modal.cardId, fields));
    else dispatch(actions.addCard(fields, modal.dayId));
    setModal(null);
  };

  if (!hydrated) return <BoardSkeleton />;

  const days = data.dayOrder.map((id) => data.days[id]).filter((d) => showArchived || !d.archived);

  return (
    <>
      <p id="move-hint" className="mb-3 text-sm text-slate-700 dark:text-slate-300">
        Drag cards to reorder or move them. With the keyboard, focus a card and press Alt + arrow
        keys. Shortcuts: Ctrl+Z undo, Ctrl+Y redo, Ctrl+N (or Alt+N) new activity.
      </p>
      <p aria-live="polite" className="sr-only">
        {moved ? describeMove(data, moved.cardId) : ''}
      </p>

      {days.length === 0 ? (
        <p className="mt-16 text-center text-slate-700 dark:text-slate-300">
          No days yet. Use “Add day” in the toolbar to start planning.
        </p>
      ) : (
        <div className="flex items-start gap-4 overflow-x-auto pb-4">
          {days.map((day) => (
            <DayColumn
              key={day.id}
              day={day}
              cards={data.cards}
              currency={currency}
              filters={deferredFilters}
              onAddCard={addCard}
              onOpenCard={openCard}
              onDeleteCard={deleteCard}
              onRename={renameDay}
              onArchive={archiveDay}
              onMoveCard={moveCard}
              onMoveBy={moveBy}
            />
          ))}
        </div>
      )}

      <Suspense fallback={<ModalFallback label="activity details" />}>
        {modal && (!modal.cardId || data.cards[modal.cardId]) && (
          <ActivityDetailModal
            card={modal.cardId ? data.cards[modal.cardId] : null}
            currency={currency}
            onClose={() => setModal(null)}
            onSave={saveCard}
            onDelete={deleteCard}
          />
        )}
      </Suspense>

      <Suspense fallback={<ModalFallback label="conflict details" />}>
        {conflict && (
          <ConflictModal
            conflict={conflict}
            days={data.days}
            currency={currency}
            onKeepMine={() => resolveConflict('mine')}
            onUseServer={() => resolveConflict('server')}
            onClose={() => resolveConflict('mine')}
          />
        )}
      </Suspense>

      {confirm && (
        <ConfirmDialog
          {...confirm}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            confirm.onConfirm();
            setConfirm(null);
          }}
        />
      )}
    </>
  );
}
