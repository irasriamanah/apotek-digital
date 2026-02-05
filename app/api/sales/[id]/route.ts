import { query } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { notFound, ok, unauthorized, withApi } from "@/lib/api";

export const GET = withApi(async (req, { params }) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const id = Number(params.id);

  const saleRows = await query(
    "SELECT id, user_id, date, total FROM sales WHERE id = ? LIMIT 1",
    [id]
  );
  const sale = saleRows?.[0];
  if (!sale) return notFound("Transaksi tidak ditemukan");

  const detailRows = await query(
    `SELECT
        sd.id AS detail_id,
        sd.sale_id,
        sd.medicine_id,
        sd.qty,
        sd.price,
        m.id AS m_id,
        m.code AS m_code,
        m.name AS m_name,
        m.category AS m_category,
        m.price AS m_price,
        m.stock AS m_stock,
        m.expired_date AS m_expired_date,
        m.createdAt AS m_createdAt
     FROM sale_details sd
     JOIN medicines m ON m.id = sd.medicine_id
     WHERE sd.sale_id = ?
     ORDER BY sd.id ASC`,
    [id]
  );

  const details = detailRows.map((r) => ({
    id: r.detail_id,
    sale_id: r.sale_id,
    medicine_id: r.medicine_id,
    qty: r.qty,
    price: r.price,
    medicine: {
      id: r.m_id,
      code: r.m_code,
      name: r.m_name,
      category: r.m_category,
      price: r.m_price,
      stock: r.m_stock,
      expired_date: r.m_expired_date,
      createdAt: r.m_createdAt,
    },
  }));

  return ok({ ...sale, details });
});
