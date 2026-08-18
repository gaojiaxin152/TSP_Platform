import { cors, queryTable } from "./_supabase.js";

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const result = await queryTable(req, "tsp_traffic_events", "id,title,severity,source_code,status,description,occurred_at,closed_at");
  return res.status(result.status).json(result.body);
}
