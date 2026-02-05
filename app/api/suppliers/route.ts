import { query } from "@/lib/db";
import { supplierSchema } from "@/lib/validators";
import { parsePaging } from "@/lib/paging";
import { verifySession } from "@/lib/auth";
import { badRequest, ok, unauthorized, withApi } from "@/lib/api";

export const GET = withApi(async (req) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const { page, pageSize, q, skip } = parsePaging(req.url);

  const like = q ? `%${q}%` : null;
  const whereSql = q ? "WHERE name LIKE ?" : "";
  const params = q ? [like] : [];

  const countRows = await query(`SELECT COUNT(*) AS total FROM suppliers ${whereSql}`, params);
  const total = Number(countRows?.[0]?.total || 0);

  const items = await query(
    `SELECT id, name, phone, address, createdAt
     FROM suppliers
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
  const parsed = supplierSchema.safeParse(body);
  if (!parsed.success)
    return badRequest("Input supplier tidak valid", parsed.error.flatten());

  const data = parsed.data;

  const res = await query(
    "INSERT INTO suppliers (name, phone, address) VALUES (?, ?, ?)",
    [data.name, data.phone, data.address]
  );

  const id = res.insertId;
  const rows = await query("SELECT id, name, phone, address, createdAt FROM suppliers WHERE id = ?", [id]);
  return ok(rows[0]);
});
