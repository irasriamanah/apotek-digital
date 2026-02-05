import { query } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { badRequest, ok, unauthorized, withApi } from "@/lib/api";

export const GET = withApi(async (req) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const url = new URL(req.url);
  const date = url.searchParams.get("date"); 

  if (!date) return badRequest("Parameter 'date' wajib diisi (yyyy-mm-dd).");

  const rows = await query(
    `
    SELECT 
      s.id,
      s.total,
      s.\`date\`
    FROM sales s
    WHERE DATE(s.\`date\`) = ?
    ORDER BY s.id DESC
    `,
    [date]
  );

  return ok({ items: rows || [] });
});
