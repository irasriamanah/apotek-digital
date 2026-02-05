import { query } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { badRequest, ok, unauthorized, withApi } from "@/lib/api";

export const GET = withApi(async (req) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const url = new URL(req.url);
  const id = Number(url.searchParams.get("id"));

  if (!id) return badRequest("Parameter 'id' wajib diisi.");

  const headerRows = await query(
    `
    SELECT 
      p.id,
      p.total,
      p.\`date\`,
      s.name AS supplier_name
    FROM purchases p
    JOIN suppliers s ON s.id = p.supplier_id
    WHERE p.id = ?
    LIMIT 1
    `,
    [id]
  );

  const purchase = headerRows?.[0];
  if (!purchase) return ok({ purchase: null, items: [] });

  const items = await query(
    `
    SELECT 
      pd.id,
      pd.qty,
      pd.price,
      m.name AS medicine_name,
      m.code AS medicine_code
    FROM purchase_details pd
    JOIN medicines m ON m.id = pd.medicine_id
    WHERE pd.purchase_id = ?
    ORDER BY pd.id ASC
    `,
    [id]
  );

  return ok({ purchase, items: items || [] });
});
