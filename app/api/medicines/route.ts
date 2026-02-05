import { query } from "@/lib/db";
import { medicineSchema } from "@/lib/validators";
import { parsePaging } from "@/lib/paging";
import { verifySession } from "@/lib/auth";
import { badRequest, ok, unauthorized, withApi } from "@/lib/api";

export const GET = withApi(async (req) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const { page, pageSize, q, skip } = parsePaging(req.url);

  const like = q ? `%${q}%` : null;
  const whereSql = q ? "WHERE code LIKE ? OR name LIKE ? OR category LIKE ?" : "";
  const params = q ? [like, like, like] : [];

  const countRows = await query(`SELECT COUNT(*) AS total FROM medicines ${whereSql}`, params);
  const total = Number(countRows?.[0]?.total || 0);

  const items = await query(
    `SELECT id, code, name, category, cost_price, price, stock, expired_date, createdAt
     FROM medicines
     ${whereSql}
     ORDER BY id DESC
     LIMIT ? OFFSET ?`,
    [...params, Number(pageSize), Number(skip)]
  );

  return ok({ items, meta: { page, pageSize, total } });
});

export const POST = withApi(async (req) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const parsed = medicineSchema.safeParse(body);
  if (!parsed.success) return badRequest("Input obat tidak valid", parsed.error.flatten());

  const data = parsed.data;
  const expiredDate = `${data.expired_date} 00:00:00`;

  const res = await query(
    `INSERT INTO medicines (code, name, category, cost_price, price, stock, expired_date)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [data.code, data.name, data.category, data.cost_price, data.price, data.stock, expiredDate]
  );

  const id = res.insertId;
  const rows = await query(
    `SELECT id, code, name, category, cost_price, price, stock, expired_date, createdAt
     FROM medicines WHERE id = ?`,
    [id]
  );

  return ok(rows?.[0]);
});
