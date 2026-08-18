import { cors } from "./_supabase.js";

export default function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  return res.status(200).json({
    name: "TSP Platform API",
    version: "1.0.0",
    endpoints: ["/api/health", "/api/vehicles", "/api/devices", "/api/events"],
    authentication: "Resource endpoints accept a Supabase Bearer token",
  });
}
