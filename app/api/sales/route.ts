import { withTransaction } from "@/lib/db";
import { saleSchema } from "@/lib/validators";
import { verifySession } from "@/lib/auth";
import { badRequest, ok, unauthorized, withApi } from "@/lib/api";

export const POST = withApi(async (req) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const parsed = saleSchema.safeParse(body);
  if (!parsed.success) return badRequest("Input penjualan tidak valid", parsed.error.flatten());

  const userId = Number(session.sub);
  const { items } = parsed.data;

  try {
    const result = await withTransaction(async (conn) => {
      const ids = items.map((i) => i.medicine_id);
      const placeholders = ids.map(() => "?").join(",");

      const [meds] = await conn.execute(
        `SELECT id, name, stock, price FROM medicines WHERE id IN (${placeholders}) FOR UPDATE`,
        ids
      );

      let total = 0;
      for (const it of items) {
        const m = meds.find((x) => x.id === it.medicine_id);
        if (!m) throw new Error("Obat tidak ditemukan");
        if (Number(m.stock) < it.qty) throw new Error(`Stok tidak cukup untuk ${m.name}`);
        total += Number(m.price) * it.qty;
      }

      const [saleRes] = await conn.execute(
        "INSERT INTO sales (user_id, total) VALUES (?, ?)",
        [userId, total]
      );
      const saleId = saleRes.insertId;

      for (const it of items) {
        const m = meds.find((x) => x.id === it.medicine_id);
        await conn.execute(
          "INSERT INTO sale_details (sale_id, medicine_id, qty, price) VALUES (?, ?, ?, ?)",
          [saleId, it.medicine_id, it.qty, m.price]
        );
        await conn.execute(
          "UPDATE medicines SET stock = stock - ? WHERE id = ?",
          [it.qty, it.medicine_id]
        );
      }

      return { id: saleId };
    });

    return ok({ id: result.id });
  } catch (e) {
    return badRequest(e.message || "Gagal transaksi");
  }
});
