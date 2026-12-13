import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { actions, initialState, tripReducer } from './tripReducer.js';
import { TripContext } from './tripContext.js';
import { loadTrip, saveTrip } from '../services/storage.js';
import { syncMutations } from '../services/api.js';
import { createInitialTrip, diffTrip, newId } from '../utils/helpers.js';

const SYNC_INTERVAL_MS = 45000;

export default function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  const [toasts, setToasts] = useState([]);
  const [online, setOnline] = useState(navigator.onLine);
  const [conflict, setConflict] = useState(null);

  const stateRef = useRef(state);
  const busyRef = useRef(false);
  const forceIds = useRef(new Set());

  useEffect(() => {
    stateRef.current = state;
  });

  const notify = useCallback((message, type = 'info') => {
    setToasts((list) => [...list, { id: newId(), message, type }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const flush = useCallback(async () => {
    const { hydrated, present, confirmed } = stateRef.current;
    if (!hydrated || busyRef.current || !navigator.onLine) return;
    const mutations = diffTrip(confirmed, present, forceIds.current);
    if (mutations.length === 0) return;

    busyRef.current = true;
    try {
      const { versions } = await syncMutations(mutations);
      forceIds.current.clear();
      dispatch(actions.syncSuccess(present, versions));
    } catch (error) {
      if (error.status === 409) {
        setConflict(error.body.conflicts[0]);
        return;
      }
      if (error.status === 500) {
        dispatch(actions.rollback());
        notify('Sync failed (server error). Your last changes were reverted.', 'error');
      }
    } finally {
      busyRef.current = false;
    }
  }, [notify]);

  const resolveConflict = useCallback(
    (choice) => {
      if (choice === 'mine') forceIds.current.add(conflict.id);
      else dispatch(actions.applyServer(conflict.server));
      setConflict(null);
      notify(choice === 'mine' ? 'Kept your version.' : 'Using the server version.');
    },
    [conflict, notify],
  );

  useEffect(() => {
    const saved = loadTrip();
    if (saved?.present) dispatch(actions.hydrate(saved.present, saved.confirmed));
    else {
      const trip = saved?.dayOrder ? saved : createInitialTrip();
      dispatch(actions.hydrate(trip, trip));
    }
  }, []);

  useEffect(() => {
    if (state.hydrated) saveTrip({ present: state.present, confirmed: state.confirmed });
  }, [state.hydrated, state.present, state.confirmed]);

  useEffect(() => {
    if (conflict) return;
    const timer = setTimeout(flush, 500);
    return () => clearTimeout(timer);
  }, [state.present, state.confirmed, conflict, flush]);

  useEffect(() => {
    const goOnline = () => {
      setOnline(true);
      flush();
    };
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    const timer = setInterval(flush, SYNC_INTERVAL_MS);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      clearInterval(timer);
    };
  }, [flush]);

  const pendingCount = useMemo(
    () => (state.hydrated ? diffTrip(state.confirmed, state.present).length : 0),
    [state.hydrated, state.confirmed, state.present],
  );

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
      online,
      pendingCount,
      conflict,
      resolveConflict,
    }),
    [state, toasts, notify, dismissToast, online, pendingCount, conflict, resolveConflict],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}
