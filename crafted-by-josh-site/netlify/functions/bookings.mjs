import { getStore } from '@netlify/blobs';

// Shared bookings store for Crafted by Josh.
// GET  -> returns the full bookings array
// POST -> { action: 'add'|'status'|'clear'|'seed', ... } mutates and returns the new array
export default async (req) => {
  const store = getStore('cbj-bookings');
  const KEY = 'all';
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Cache-Control': 'no-store',
  };

  if (req.method === 'OPTIONS') return new Response('', { headers });

  if (req.method === 'GET') {
    const data = (await store.get(KEY, { type: 'json' })) || [];
    return new Response(JSON.stringify(data), { headers });
  }

  if (req.method === 'POST') {
    let body = {};
    try { body = await req.json(); } catch (e) {}
    let data = (await store.get(KEY, { type: 'json' })) || [];

    if (body.action === 'add' && body.booking) {
      data.push(body.booking);
    } else if (body.action === 'status') {
      const it = data.find((x) => x.id === body.id);
      if (it) it.status = body.status;
    } else if (body.action === 'clear') {
      data = [];
    } else if (body.action === 'seed' && Array.isArray(body.bookings)) {
      data = body.bookings;
    }

    await store.setJSON(KEY, data);
    return new Response(JSON.stringify(data), { headers });
  }

  return new Response('Method not allowed', { status: 405, headers });
};
