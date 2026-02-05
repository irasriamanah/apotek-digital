import { query } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { ok, unauthorized, withApi } from "@/lib/api";

export const GET = withApi(async (req) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const userId = Number(session.sub);
  const rows = await query(
    "SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1",
    [userId]
  );
  const user = rows?.[0];
  if (!user) return unauthorized();

  return ok({ user });
});
