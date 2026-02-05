import { query } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { badRequest, ok, unauthorized, withApi } from "@/lib/api";

async function getColumns(table) {
  const cols = await query(`SHOW COLUMNS FROM \`${table}\``);
  return (cols || []).map((c) => c.Field);
}

function pick(cols, candidates) {
  return candidates.find((c) => cols.includes(c)) || null;
}

export const GET = withApi(async (req, { params }) => {
  const session = await verifySession(req);
  if (!session) return unauthorized();

  const purchaseId = Number(params.id);
  if (!purchaseId) return badRequest("ID purchase tidak valid");

  const pCols = await getColumns("purchases");
  const pdCols = await getColumns("purchase_details");
  const sCols = await getColumns("suppliers");
  const mCols = await getColumns("medicines");

  const pTime = pick(pCols, ["createdAt", "created_at", "created"]);
  const pSupplier = pick(pCols, ["supplier_id", "supplierId"]);
  const pdPurchase = pick(pdCols, ["purchase_id", "purchaseId"]);
  const pdMed = pick(pdCols, ["medicine_id", "medicineId"]);
  const pdQty = pick(pdCols, ["qty", "quantity"]);
  const pdPrice = pick(pdCols, ["price", "buy_price"]);

  if (!pTime || !pSupplier || !pdPurchase || !pdMed || !pdQty || !pdPrice) {
    return badRequest("Struktur tabel tidak sesuai (kolom wajib tidak ditemukan).");
  }
  if (!sCols.includes("name")) return badRequest("Kolom name di suppliers tidak ditemukan.");
  if (!mCols.includes("name")) return badRequest("Kolom name di medicines tidak ditemukan.");

  const headerRows = await query(
    `
    SELECT
      p.id AS id,
      p.\`${pTime}\` AS createdAt,
      s.name AS supplierName
    FROM purchases p
    JOIN suppliers s ON s.id = p.\`${pSupplier}\`
    WHERE p.id = ?
    LIMIT 1
    `,
    [purchaseId]
  );

  const header = headerRows?.[0];
  if (!header) return badRequest("Transaksi pembelian tidak ditemukan.");

  const itemRows = await query(
    `
    SELECT
      m.name AS medicineName,
      pd.\`${pdQty}\` AS qty,
      pd.\`${pdPrice}\` AS price,
      (pd.\`${pdQty}\` * pd.\`${pdPrice}\`) AS subtotal
    FROM purchase_details pd
    JOIN medicines m ON m.id = pd.\`${pdMed}\`
    WHERE pd.\`${pdPurchase}\` = ?
    ORDER BY m.name ASC
    `,
    [purchaseId]
  );

  const total = (itemRows || []).reduce((a, it) => a + Number(it.subtotal || 0), 0);

  return ok({
    purchase: {
      id: Number(header.id),
      createdAt: header.createdAt,
      supplierName: header.supplierName,
      total,
    },
    items: (itemRows || []).map((it) => ({
      medicineName: it.medicineName,
      qty: Number(it.qty || 0),
      price: Number(it.price || 0),
      subtotal: Number(it.subtotal || 0),
    })),
  });
});
