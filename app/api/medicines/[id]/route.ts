import { query } from "@/lib/db";
import { medicineSchema } from "@/lib/validators";
import { verifySession } from "@/lib/auth";
import { badRequest, ok, unauthorized, withApi } from "@/lib/api";

export const PUT = withApi(async (req, { params }) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const id = Number(params.id);
  if (!id) return badRequest("ID tidak valid");

  const body = await req.json().catch(() => ({}));
  const parsed = medicineSchema.safeParse(body);
  if (!parsed.success) return badRequest("Input obat tidak valid", parsed.error.flatten());

  const data = parsed.data;
  const expiredDate = `${data.expired_date} 00:00:00`;

  await query(
    `UPDATE medicines
     SET code=?, name=?, category=?, cost_price=?, price=?, stock=?, expired_date=?
     WHERE id=?`,
    [data.code, data.name, data.category, data.cost_price, data.price, data.stock, expiredDate, id]
  );

  const rows = await query(
    `SELECT id, code, name, category, cost_price, price, stock, expired_date, createdAt
     FROM medicines WHERE id = ?`,
    [id]
  );

  return ok(rows?.[0]);
});

export const DELETE = withApi(async (req, { params }) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const id = Number(params.id);
  if (!id) return badRequest("ID tidak valid");

  await query("DELETE FROM medicines WHERE id = ?", [id]);
  return ok({ ok: true });
});
