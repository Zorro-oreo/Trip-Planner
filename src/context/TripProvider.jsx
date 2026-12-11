import { useEffect, useMemo, useReducer } from 'react';
import { actions, initialState, tripReducer } from './tripReducer.js';
import { TripContext } from './tripContext.js';
import { loadTrip, saveTrip } from '../services/storage.js';
import { createInitialTrip } from '../utils/helpers.js';

export default function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);

  useEffect(() => {
    const saved = loadTrip();
    dispatch(actions.hydrate(saved?.dayOrder ? saved : createInitialTrip()));
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const timer = setTimeout(() => saveTrip(state.present), 300);
    return () => clearTimeout(timer);
  }, [state.hydrated, state.present]);

  const value = useMemo(
    () => ({
      hydrated: state.hydrated,
      data: state.present,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
      dispatch,
      actions,
    }),
    [state],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}
