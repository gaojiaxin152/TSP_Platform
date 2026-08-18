import { SUPABASE_URL, cors } from "./_supabase.js";

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const startedAt = Date.now();
  let database = "reachable";
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/`, { method: "HEAD" });
    if (response.status >= 500) database = "degraded";
  } catch {
    database = "unreachable";
  }

  return res.status(database === "unreachable" ? 503 : 200).json({
    service: "tsp-platform-api",
    status: database === "unreachable" ? "degraded" : "ok",
    database,
    region: process.env.VERCEL_REGION || "local",
    latencyMs: Date.now() - startedAt,
    timestamp: new Date().toISOString(),
  });
}
