export const newId = () => crypto.randomUUID();

export const now = () => new Date().toISOString();

export const OVERPACKED_MINUTES = 720;

export const CATEGORY_TAGS = ['Transit', 'Food', 'Sightseeing', 'Hotel', 'Shopping', 'Activity'];

export const CURRENCIES = {
  EGP: { label: 'L.E.', rate: 1 },
  USD: { label: 'USD', rate: 1 / 50 },
  EUR: { label: 'EUR', rate: 1 / 54 },
};

export function formatMoney(amountEGP, currency = 'EGP') {
  const { label, rate } = CURRENCIES[currency];
  const value = (Number(amountEGP) || 0) * rate;
  return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${label}`;
}

export function formatDuration(minutes) {
  const m = Math.max(0, Math.round(Number(minutes) || 0));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${rest}m`;
  return rest === 0 ? `${h}h` : `${h}h ${rest}m`;
}

export function dayTotals(day, cards) {
  let duration = 0;
  let cost = 0;
  for (const id of day.cardIds) {
    const card = cards[id];
    if (!card) continue;
    duration += Number(card.duration) || 0;
    cost += Number(card.cost) || 0;
  }
  return { duration, cost, count: day.cardIds.length, overpacked: duration > OVERPACKED_MINUTES };
}

export function tripTotals(state) {
  let spend = 0;
  let activities = 0;
  for (const dayId of state.dayOrder) {
    const day = state.days[dayId];
    if (!day || day.archived) continue;
    const t = dayTotals(day, state.cards);
    spend += t.cost;
    activities += t.count;
  }
  const budget = Number(state.trip.budget) || 0;
  return { spend, activities, budget, overBudget: budget > 0 && spend > budget };
}

export function readFilters(search) {
  const params = new URLSearchParams(search);
  return {
    q: params.get('q') ?? '',
    tags: params.getAll('tag').filter((tag) => CATEGORY_TAGS.includes(tag)),
  };
}

export function filtersToSearch({ q, tags }) {
  const params = new URLSearchParams();
  tags.forEach((tag) => params.append('tag', tag));
  if (q) params.set('q', q);
  const search = params.toString();
  return search ? `?${search}` : '';
}

export const hasFilters = ({ q, tags }) => q.trim() !== '' || tags.length > 0;

export function countMatches(data, filters) {
  let shown = 0;
  let total = 0;
  for (const dayId of data.dayOrder) {
    const day = data.days[dayId];
    if (day.archived) continue;
    for (const cardId of day.cardIds) {
      total++;
      if (cardMatches(data.cards[cardId], filters)) shown++;
    }
  }
  return { shown, total };
}

export function cardMatches(card, { q = '', tags = [] }) {
  if (tags.length && !tags.some((t) => card.tags.includes(t))) return false;
  if (!q) return true;
  const needle = q.trim().toLowerCase();
  return card.title.toLowerCase().includes(needle) || card.notes.toLowerCase().includes(needle);
}

export function makeDay(title) {
  return { id: newId(), title, cardIds: [], archived: false, version: 1, lastModifiedAt: now() };
}

export function makeCard(fields, dayId) {
  return {
    id: newId(),
    title: fields.title.trim(),
    notes: (fields.notes ?? '').trim(),
    duration: Number(fields.duration) || 0,
    cost: Number(fields.cost) || 0,
    tags: fields.tags ?? [],
    dayId,
    version: 1,
    lastModifiedAt: now(),
  };
}

export function createInitialTrip() {
  const ideas = makeDay('Unscheduled Ideas');
  const day1 = makeDay('Day 1: Arrival');
  const day2 = makeDay('Day 2: Old Cairo');
  const seed = [
    [day1, { title: 'Flight to Cairo', duration: 240, cost: 9500, tags: ['Transit'] }],
    [day1, { title: 'Hotel check-in', duration: 30, cost: 3200, tags: ['Hotel'] }],
    [day1, { title: 'Dinner at Abou El Sid', duration: 90, cost: 900, tags: ['Food'] }],
    [
      day2,
      {
        title: 'Egyptian Museum',
        notes: 'Book tickets online',
        duration: 180,
        cost: 550,
        tags: ['Sightseeing'],
      },
    ],
    [
      day2,
      { title: 'Khan el-Khalili', duration: 120, cost: 400, tags: ['Shopping', 'Sightseeing'] },
    ],
    [ideas, { title: 'Nile felucca ride', duration: 60, cost: 300, tags: ['Activity'] }],
  ];
  const cards = {};
  for (const [day, fields] of seed) {
    const card = makeCard({ notes: '', ...fields }, day.id);
    cards[card.id] = card;
    day.cardIds.push(card.id);
  }
  return {
    trip: { id: newId(), name: 'Cairo Getaway', budget: 20000 },
    days: { [ideas.id]: ideas, [day1.id]: day1, [day2.id]: day2 },
    dayOrder: [ideas.id, day1.id, day2.id],
    cards,
  };
}

function sameEntity(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  const strip = ({ version: _v, lastModifiedAt: _t, ...rest }) => JSON.stringify(rest);
  return strip(a) === strip(b);
}

export function diffTrip(base, current, forceIds = new Set()) {
  const mutations = [];
  const add = (kind, id, before, after) => {
    if (sameEntity(before, after)) return;
    mutations.push({
      kind,
      id,
      baseVersion: before?.version ?? 0,
      data: after ?? null,
      force: forceIds.has(id),
    });
  };

  add(
    'trip',
    current.trip.id,
    { ...base.trip, dayOrder: base.dayOrder },
    { ...current.trip, dayOrder: current.dayOrder },
  );
  for (const id of new Set([...Object.keys(base.days), ...Object.keys(current.days)])) {
    add('day', id, base.days[id], current.days[id]);
  }
  for (const id of new Set([...Object.keys(base.cards), ...Object.keys(current.cards)])) {
    add('card', id, base.cards[id], current.cards[id]);
  }
  return mutations;
}
