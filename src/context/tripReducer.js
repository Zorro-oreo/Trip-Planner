import { makeCard, makeDay, now } from '../utils/helpers.js';

export const HISTORY_LIMIT = 100;

export const A = {
  HYDRATE: 'HYDRATE',
  ADD_DAY: 'ADD_DAY',
  UPDATE_DAY: 'UPDATE_DAY',
  ADD_CARD: 'ADD_CARD',
  UPDATE_CARD: 'UPDATE_CARD',
  DELETE_CARD: 'DELETE_CARD',
  MOVE_CARD: 'MOVE_CARD',
  MOVE_CARD_BY: 'MOVE_CARD_BY',
  SET_BUDGET: 'SET_BUDGET',
  SYNC_SUCCESS: 'SYNC_SUCCESS',
  ROLLBACK: 'ROLLBACK',
  APPLY_SERVER: 'APPLY_SERVER',
  UNDO: 'UNDO',
  REDO: 'REDO',
};

export const actions = {
  hydrate: (present, confirmed) => ({ type: A.HYDRATE, present, confirmed }),
  syncSuccess: (sent, versions) => ({ type: A.SYNC_SUCCESS, sent, versions }),
  rollback: () => ({ type: A.ROLLBACK }),
  applyServer: (card) => ({ type: A.APPLY_SERVER, card }),
  addDay: (title) => ({ type: A.ADD_DAY, day: makeDay(title.trim()) }),
  renameDay: (dayId, title) => ({
    type: A.UPDATE_DAY,
    dayId,
    changes: { title: title.trim() },
    at: now(),
  }),
  setDayArchived: (dayId, archived) => ({
    type: A.UPDATE_DAY,
    dayId,
    changes: { archived },
    at: now(),
  }),
  addCard: (fields, dayId) => ({ type: A.ADD_CARD, card: makeCard(fields, dayId) }),
  updateCard: (cardId, changes) => ({ type: A.UPDATE_CARD, cardId, changes, at: now() }),
  deleteCard: (cardId) => ({ type: A.DELETE_CARD, cardId }),
  moveCard: (cardId, toDayId, beforeId) => ({
    type: A.MOVE_CARD,
    cardId,
    toDayId,
    beforeId,
    at: now(),
  }),
  moveCardBy: (cardId, direction) => ({ type: A.MOVE_CARD_BY, cardId, direction, at: now() }),
  setBudget: (budget) => ({ type: A.SET_BUDGET, budget: Number(budget) || 0 }),
  undo: () => ({ type: A.UNDO }),
  redo: () => ({ type: A.REDO }),
};

export const initialState = {
  hydrated: false,
  present: { trip: { id: '', name: '', budget: 0 }, days: {}, dayOrder: [], cards: {} },
  confirmed: null,
  past: [],
  future: [],
};

function withVersions(data, versions) {
  const cards = { ...data.cards };
  const days = { ...data.days };
  for (const [id, version] of Object.entries(versions)) {
    if (cards[id]) cards[id] = { ...cards[id], version };
    if (days[id]) days[id] = { ...days[id], version };
  }
  return { ...data, cards, days };
}

function putCard(data, card) {
  if (!data.days[card.dayId]) return data;
  const old = data.cards[card.id];
  const days = { ...data.days };
  if (old && old.dayId !== card.dayId) {
    const from = days[old.dayId];
    days[from.id] = { ...from, cardIds: from.cardIds.filter((id) => id !== card.id) };
  }
  if (!old || old.dayId !== card.dayId) {
    const to = days[card.dayId];
    days[to.id] = { ...to, cardIds: [...to.cardIds, card.id] };
  }
  return { ...data, days, cards: { ...data.cards, [card.id]: card } };
}

function tripData(data, action) {
  switch (action.type) {
    case A.ADD_DAY:
      return {
        ...data,
        days: { ...data.days, [action.day.id]: action.day },
        dayOrder: [...data.dayOrder, action.day.id],
      };

    case A.UPDATE_DAY: {
      const day = data.days[action.dayId];
      if (!day) return data;
      return {
        ...data,
        days: { ...data.days, [day.id]: { ...day, ...action.changes, lastModifiedAt: action.at } },
      };
    }

    case A.ADD_CARD: {
      const { card } = action;
      const day = data.days[card.dayId];
      if (!day) return data;
      return {
        ...data,
        cards: { ...data.cards, [card.id]: card },
        days: { ...data.days, [day.id]: { ...day, cardIds: [...day.cardIds, card.id] } },
      };
    }

    case A.UPDATE_CARD: {
      const card = data.cards[action.cardId];
      if (!card) return data;
      return {
        ...data,
        cards: {
          ...data.cards,
          [card.id]: { ...card, ...action.changes, lastModifiedAt: action.at },
        },
      };
    }

    case A.DELETE_CARD: {
      const card = data.cards[action.cardId];
      if (!card) return data;
      const { [card.id]: _removed, ...cards } = data.cards;
      const day = data.days[card.dayId];
      return {
        ...data,
        cards,
        days: {
          ...data.days,
          [day.id]: { ...day, cardIds: day.cardIds.filter((id) => id !== card.id) },
        },
      };
    }

    case A.MOVE_CARD: {
      const card = data.cards[action.cardId];
      const from = card && data.days[card.dayId];
      const to = data.days[action.toDayId];
      if (!card || !to || action.beforeId === card.id) return data;

      const sourceIds = from.cardIds.filter((id) => id !== card.id);
      const targetIds = from.id === to.id ? [...sourceIds] : [...to.cardIds];
      const index = targetIds.indexOf(action.beforeId);
      targetIds.splice(index === -1 ? targetIds.length : index, 0, card.id);

      if (from.id === to.id && targetIds.join() === from.cardIds.join()) return data;

      return {
        ...data,
        days: {
          ...data.days,
          [from.id]: { ...from, cardIds: sourceIds },
          [to.id]: { ...to, cardIds: targetIds },
        },
        cards: { ...data.cards, [card.id]: { ...card, dayId: to.id, lastModifiedAt: action.at } },
      };
    }

    case A.MOVE_CARD_BY: {
      const card = data.cards[action.cardId];
      if (!card) return data;
      const day = data.days[card.dayId];
      const i = day.cardIds.indexOf(card.id);
      const move = (toDayId, beforeId) =>
        tripData(data, { type: A.MOVE_CARD, cardId: card.id, toDayId, beforeId, at: action.at });

      if (action.direction === 'up') return i === 0 ? data : move(day.id, day.cardIds[i - 1]);
      if (action.direction === 'down') {
        return i === day.cardIds.length - 1 ? data : move(day.id, day.cardIds[i + 2] ?? null);
      }

      const openDays = data.dayOrder.filter((id) => !data.days[id].archived);
      const step = action.direction === 'left' ? -1 : 1;
      const targetId = openDays[openDays.indexOf(day.id) + step];
      return targetId ? move(targetId, null) : data;
    }

    case A.SET_BUDGET:
      return { ...data, trip: { ...data.trip, budget: action.budget } };

    default:
      return data;
  }
}

export function tripReducer(state, action) {
  switch (action.type) {
    case A.HYDRATE:
      return {
        hydrated: true,
        present: action.present,
        confirmed: action.confirmed,
        past: [],
        future: [],
      };

    case A.SYNC_SUCCESS:
      return {
        ...state,
        present: withVersions(state.present, action.versions),
        confirmed: withVersions(action.sent, action.versions),
      };

    case A.ROLLBACK:
      return { ...state, present: state.confirmed, future: [] };

    case A.APPLY_SERVER:
      return {
        ...state,
        present: putCard(state.present, action.card),
        confirmed: putCard(state.confirmed, action.card),
      };

    case A.UNDO:
      if (state.past.length === 0) return state;
      return {
        ...state,
        present: state.past.at(-1),
        past: state.past.slice(0, -1),
        future: [...state.future, state.present],
      };

    case A.REDO:
      if (state.future.length === 0) return state;
      return {
        ...state,
        present: state.future.at(-1),
        past: [...state.past, state.present],
        future: state.future.slice(0, -1),
      };

    default: {
      const present = tripData(state.present, action);
      if (present === state.present) return state;
      return {
        ...state,
        present,
        past: [...state.past, state.present].slice(-HISTORY_LIMIT),
        future: [],
      };
    }
  }
}
