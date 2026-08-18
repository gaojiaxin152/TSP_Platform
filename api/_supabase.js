const SUPABASE_URL = process.env.SUPABASE_URL || "https://hirhvmfxcynbnsbnylyd.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_0UKPXKyb1lgOoCO3GB05Vg_0e-hRBaB";

export function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "authorization, content-type");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
}

export async function queryTable(req, table, select = "*") {
  const authorization = req.headers.authorization || `Bearer ${SUPABASE_PUBLISHABLE_KEY}`;
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=${encodeURIComponent(select)}`, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      authorization,
      accept: "application/json",
    },
  });
  const body = await response.json().catch(() => ({ message: "Invalid upstream response" }));
  return { status: response.status, body };
}

export { SUPABASE_URL };
