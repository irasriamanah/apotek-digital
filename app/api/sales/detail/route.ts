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
      s.id,
      s.total,
      s.\`date\`
    FROM sales s
    WHERE s.id = ?
    LIMIT 1
    `,
    [id]
  );

  const sale = headerRows?.[0];
  if (!sale) return ok({ sale: null, items: [] });


  const items = await query(
    `
    SELECT 
      sd.id,
      sd.qty,
      sd.price,
      m.name AS medicine_name,
      m.code AS medicine_code
    FROM sale_details sd
    JOIN medicines m ON m.id = sd.medicine_id
    WHERE sd.sale_id = ?
    ORDER BY sd.id ASC
    `,
    [id]
  );

  return ok({ sale, items: items || [] });
});
