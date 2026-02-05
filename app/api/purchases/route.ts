import { withTransaction } from "@/lib/db";
import { purchaseSchema } from "@/lib/validators";
import { verifySession } from "@/lib/auth";
import { badRequest, ok, unauthorized, withApi } from "@/lib/api";

export const POST = withApi(async (req) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const parsed = purchaseSchema.safeParse(body);
  if (!parsed.success) return badRequest("Input pembelian tidak valid", parsed.error.flatten());

  const { supplier_id, items } = parsed.data;

  try {
    const result = await withTransaction(async (conn) => {
      const total = items.reduce((a, it) => a + it.qty * it.price, 0);

      const [purchaseRes] = await conn.execute(
        "INSERT INTO purchases (supplier_id, total) VALUES (?, ?)",
        [supplier_id, total]
      );
      const purchaseId = purchaseRes.insertId;

      for (const it of items) {
        await conn.execute(
          "INSERT INTO purchase_details (purchase_id, medicine_id, qty, price) VALUES (?, ?, ?, ?)",
          [purchaseId, it.medicine_id, it.qty, it.price]
        );
        await conn.execute(
          "UPDATE medicines SET stock = stock + ? WHERE id = ?",
          [it.qty, it.medicine_id]
        );
      }

      const [pRows] = await conn.execute(
        "SELECT id, supplier_id, date, total FROM purchases WHERE id = ?",
        [purchaseId]
      );
      const [dRows] = await conn.execute(
        "SELECT id, purchase_id, medicine_id, qty, price FROM purchase_details WHERE purchase_id = ?",
        [purchaseId]
      );

      return { ...pRows[0], details: dRows };
    });

    return ok(result);
  } catch (e) {
    return badRequest(e.message || "Gagal transaksi");
  }
});
