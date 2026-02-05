import { query } from "@/lib/db";
import { supplierSchema } from "@/lib/validators";
import { verifySession } from "@/lib/auth";
import { badRequest, notFound, ok, unauthorized, withApi } from "@/lib/api";

export const PUT = withApi(async (req, { params }) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const id = Number(params.id);
  const body = await req.json().catch(() => ({}));
  const parsed = supplierSchema.safeParse(body);
  if (!parsed.success) return badRequest("Input supplier tidak valid", parsed.error.flatten());

  const data = parsed.data;

  await query(
    "UPDATE suppliers SET name = ?, phone = ?, address = ? WHERE id = ?",
    [data.name, data.phone, data.address, id]
  );

  const rows = await query("SELECT id, name, phone, address, createdAt FROM suppliers WHERE id = ?", [id]);
  if (!rows[0]) return notFound("Supplier tidak ditemukan");
  return ok(rows[0]);
});

export const DELETE = withApi(async (req, { params }) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const id = Number(params.id);
  await query("DELETE FROM suppliers WHERE id = ?", [id]);
  return ok({ ok: true });
});
