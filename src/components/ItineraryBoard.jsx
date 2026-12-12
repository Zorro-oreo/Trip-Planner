import { useCallback, useState } from 'react';
import DayColumn from './DayColumn.jsx';
import ActivityDetailModal from './ActivityDetailModal.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { useTrip } from '../context/tripContext.js';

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
  const { hydrated, data, dispatch, actions, notify } = useTrip();
  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);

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

  const saveCard = (fields) => {
    if (modal.cardId) dispatch(actions.updateCard(modal.cardId, fields));
    else dispatch(actions.addCard(fields, modal.dayId));
    setModal(null);
  };

  if (!hydrated) return <BoardSkeleton />;

  const days = data.dayOrder.map((id) => data.days[id]).filter((d) => showArchived || !d.archived);

  return (
    <>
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
              filters={filters}
              onAddCard={addCard}
              onOpenCard={openCard}
              onDeleteCard={deleteCard}
              onRename={renameDay}
              onArchive={archiveDay}
            />
          ))}
        </div>
      )}

      {modal && (!modal.cardId || data.cards[modal.cardId]) && (
        <ActivityDetailModal
          card={modal.cardId ? data.cards[modal.cardId] : null}
          currency={currency}
          onClose={() => setModal(null)}
          onSave={saveCard}
          onDelete={deleteCard}
        />
      )}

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
