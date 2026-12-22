// Real-time cross-device presence & visit counter for Vercel Serverless Functions.
// Uses Upstash/Vercel KV if configured via env vars, and falls back to a warm in-memory store.

const TTL_MS = 28_000;
const sessions = new Map();
let totalVisits = 0;

function prune() {
  const now = Date.now();
  for (const [id, info] of sessions.entries()) {
    if (now - info.lastSeen > TTL_MS) {
      sessions.delete(id);
    }
  }
}

async function kvCommand(args) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.result ?? null;
  } catch {
    return null;
  }
}

async function handleWithKv(body) {
  const now = Date.now();
  const id = String(body.id || "").slice(0, 64);
  const location = String(body.location || "Online").slice(0, 64);

  if (body.action === "leave" && id) {
    await kvCommand(["HDEL", "katto:presence", id]);
  } else if (id) {
    await kvCommand(["HSET", "katto:presence", id, JSON.stringify({ lastSeen: now, location })]);
  }

  let visits;
  if (body.newVisit) {
    visits = await kvCommand(["INCR", "katto:visits"]);
  } else {
    visits = await kvCommand(["GET", "katto:visits"]);
  }

  const rawMap = await kvCommand(["HGETALL", "katto:presence"]);
  const active = [];
  if (Array.isArray(rawMap)) {
    for (let i = 0; i < rawMap.length; i += 2) {
      const sid = rawMap[i];
      try {
        const parsed = JSON.parse(rawMap[i + 1]);
        if (now - parsed.lastSeen <= TTL_MS) {
          active.push({ id: sid, location: parsed.location || "Online" });
        } else {
          await kvCommand(["HDEL", "katto:presence", sid]);
        }
      } catch {
        // ignore malformed entry
      }
    }
  }

  return {
    online: Math.max(1, active.length),
    visits: Math.max(1, Number(visits) || 1),
    peers: active,
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  let body = {};
  if (req.method === "POST") {
    if (typeof req.body === "string") {
      try {
        body = JSON.parse(req.body);
      } catch {
        body = {};
      }
    } else if (req.body && typeof req.body === "object") {
      body = req.body;
    }
  }

  const hasKv = Boolean(
    (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL) &&
      (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN)
  );

  if (hasKv) {
    const kvRes = await handleWithKv(body);
    return res.status(200).json(kvRes);
  }

  prune();
  const id = String(body.id || "").slice(0, 64);
  const location = String(body.location || "Online").slice(0, 64);

  if (body.action === "leave" && id) {
    sessions.delete(id);
  } else if (id) {
    sessions.set(id, { lastSeen: Date.now(), location });
  }

  if (body.newVisit) {
    totalVisits += 1;
  } else if (totalVisits === 0) {
    totalVisits = Math.max(1, sessions.size);
  }

  const peers = Array.from(sessions.entries()).map(([sid, info]) => ({
    id: sid,
    location: info.location,
  }));

  return res.status(200).json({
    online: Math.max(1, peers.length),
    visits: Math.max(totalVisits, peers.length),
    peers,
  });
}
