import { delay, http, HttpResponse } from 'msw';

export const serverSettings = { mode: 'normal' };

export function setServerMode(mode) {
  serverSettings.mode = mode;
}

const db = new Map();

function simulateOtherUserEdit(mutation) {
  const edited = {
    ...mutation.data,
    title: `${mutation.data.title} (edited by travel partner)`,
    cost: mutation.data.cost + 150,
  };
  const record = { version: mutation.baseVersion + 1, data: edited };
  db.set(mutation.id, record);
  return record;
}

export const handlers = [
  http.post('/api/sync', async ({ request }) => {
    await delay(300 + Math.random() * 500);

    if (serverSettings.mode === 'fail') {
      return HttpResponse.json({ message: 'Internal server error' }, { status: 500 });
    }

    const { mutations } = await request.json();
    const conflicts = [];

    for (const m of mutations) {
      if (m.kind === 'trip' || m.force) continue;
      let stored = db.get(m.id);
      if (serverSettings.mode === 'conflict' && m.kind === 'card' && m.data && !conflicts.length) {
        stored = simulateOtherUserEdit(m);
      }
      if (stored && m.baseVersion < stored.version) {
        conflicts.push({ ...m, server: { ...stored.data, version: stored.version } });
      }
    }

    if (conflicts.length) {
      return HttpResponse.json({ message: 'Version conflict', conflicts }, { status: 409 });
    }

    const versions = {};
    for (const m of mutations) {
      if (m.kind === 'trip') continue;
      if (!m.data) {
        db.delete(m.id);
        continue;
      }
      const version = Math.max(db.get(m.id)?.version ?? 0, m.baseVersion) + 1;
      db.set(m.id, { version, data: m.data });
      versions[m.id] = version;
    }
    return HttpResponse.json({ versions });
  }),
];
