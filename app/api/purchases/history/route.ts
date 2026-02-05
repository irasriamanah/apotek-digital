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
      p.id,
      p.total,
      p.\`date\`,
      s.name AS supplier_name
    FROM purchases p
    JOIN suppliers s ON s.id = p.supplier_id
    WHERE DATE(p.\`date\`) = ?
    ORDER BY p.id DESC
    `,
    [date]
  );

  return ok({ items: rows || [] });
});
