import { cors, queryTable } from "./_supabase.js";

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const result = await queryTable(req, "tsp_vehicles", "code,vehicle_type,status,speed_kmh,battery_percent,route_name,last_seen_at");
  return res.status(result.status).json(result.body);
}
