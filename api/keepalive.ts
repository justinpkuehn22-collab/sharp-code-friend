// Runs once a day (see vercel.json) and calls the shelf backend, so Lovable Cloud
// sees regular activity and doesn't pause the backend after a quiet week.
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const backend = `${env.SHELF_BACKEND_URL ?? "https://dxduptyrlcjubeytgkbh.supabase.co"}/functions/v1/shelf?action=status`;

export const GET = async (): Promise<Response> => {
  try {
    const res = await fetch(backend, { headers: { "cache-control": "no-store" } });
    return Response.json({ backend: res.status });
  } catch (e) {
    return Response.json({ backend: "unreachable", detail: String(e) }, { status: 502 });
  }
};
