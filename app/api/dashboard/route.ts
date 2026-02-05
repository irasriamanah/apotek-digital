import { query } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { ok, unauthorized, withApi } from "@/lib/api";

export const GET = withApi(async (req) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const totalRows = await query("SELECT COUNT(*) AS totalMedicines FROM medicines");
  const totalMedicines = Number(totalRows?.[0]?.totalMedicines || 0);

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const [todaySalesRows, todayPurchasesRows] = await Promise.all([
    query("SELECT COUNT(*) AS c FROM sales WHERE date >= ? AND date <= ?", [start, end]),
    query("SELECT COUNT(*) AS c FROM purchases WHERE date >= ? AND date <= ?", [start, end]),
  ]);

  const todaySales = Number(todaySalesRows?.[0]?.c || 0);
  const todayPurchases = Number(todayPurchasesRows?.[0]?.c || 0);

  const lowStock = await query(
    "SELECT id, code, name, category, price, stock, expired_date, createdAt FROM medicines WHERE stock <= 5 ORDER BY stock ASC LIMIT 5"
  );

  const expLimit = new Date();
  expLimit.setDate(expLimit.getDate() + 30);

  const expiringSoon = await query(
    "SELECT id, code, name, category, price, stock, expired_date, createdAt FROM medicines WHERE expired_date <= ? ORDER BY expired_date ASC LIMIT 5",
    [expLimit]
  );

  return ok({
    totalMedicines,
    todayTransactions: todaySales + todayPurchases,
    lowStock,
    expiringSoon,
  });
});
