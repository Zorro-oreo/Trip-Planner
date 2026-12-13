import { makeCard, makeDay, newId } from './helpers.js';

const TEMPLATES = [
  ['Taxi to', 'Transit', 20, 60, 80, 300],
  ['Metro ride to', 'Transit', 15, 40, 10, 30],
  ['Train to', 'Transit', 120, 300, 200, 900],
  ['Breakfast at', 'Food', 30, 60, 100, 350],
  ['Lunch at', 'Food', 45, 90, 200, 700],
  ['Dinner at', 'Food', 60, 120, 300, 1200],
  ['Visit', 'Sightseeing', 60, 180, 100, 900],
  ['Guided tour of', 'Sightseeing', 90, 240, 400, 1500],
  ['Check in at', 'Hotel', 20, 40, 1500, 4500],
  ['Souvenirs at', 'Shopping', 30, 90, 150, 1000],
  ['Boat trip near', 'Activity', 60, 180, 250, 1200],
  ['Photo walk around', 'Activity', 45, 120, 0, 100],
];

const PLACES = [
  'Giza Plateau',
  'Egyptian Museum',
  'Khan el-Khalili',
  'Coptic Cairo',
  'Al-Azhar Park',
  'Cairo Tower',
  'Zamalek',
  'Saqqara',
  'Dahshur',
  'Memphis',
  'Luxor Temple',
  'Karnak',
  'Valley of the Kings',
  'Aswan Corniche',
  'Philae Temple',
  'Abu Simbel',
  'Alexandria Library',
  'Citadel of Qaitbay',
  'Montaza Palace',
  'Siwa Oasis',
  'Dahab',
  'Mount Sinai',
  'Hurghada Marina',
];

const random = (min, max) => Math.round(min + Math.random() * (max - min));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function createSeedTrip(cardCount = 520, dayCount = 12) {
  const days = [makeDay('Unscheduled Ideas')];
  for (let i = 1; i <= dayCount; i++) days.push(makeDay(`Day ${i}: ${pick(PLACES)}`));

  const cards = {};
  for (let i = 0; i < cardCount; i++) {
    const [verb, tag, minDur, maxDur, minCost, maxCost] = pick(TEMPLATES);
    const day = days[i % days.length];
    const card = makeCard(
      {
        title: `${verb} ${pick(PLACES)}`,
        notes: `Seeded activity #${i + 1}`,
        duration: random(minDur, maxDur),
        cost: random(minCost, maxCost),
        tags: [tag],
      },
      day.id,
    );
    cards[card.id] = card;
    day.cardIds.push(card.id);
  }

  return {
    trip: { id: newId(), name: 'Grand Egypt Tour (500+ activities)', budget: 250000 },
    days: Object.fromEntries(days.map((d) => [d.id, d])),
    dayOrder: days.map((d) => d.id),
    cards,
  };
}
