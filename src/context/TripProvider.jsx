import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { actions, initialState, tripReducer } from './tripReducer.js';
import { TripContext } from './tripContext.js';
import { loadTrip, saveTrip } from '../services/storage.js';
import { createInitialTrip, newId } from '../utils/helpers.js';

export default function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const saved = loadTrip();
    dispatch(actions.hydrate(saved?.dayOrder ? saved : createInitialTrip()));
  }, []);

  useEffect(() => {
    if (state.hydrated) saveTrip(state.present);
  }, [state.hydrated, state.present]);

  const notify = useCallback((message, type = 'info') => {
    setToasts((list) => [...list, { id: newId(), message, type }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      hydrated: state.hydrated,
      data: state.present,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      dispatch,
      actions,
      toasts,
      notify,
      dismissToast,
    }),
    [state, toasts, notify, dismissToast],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}
