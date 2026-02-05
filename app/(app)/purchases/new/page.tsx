"use client";
import { useEffect, useMemo, useState } from "react";
import { Button, Card, CardBody, CardHeader, Input, Label, Select, Table, Th, Td } from "@/components/ui";

function toISODate(d) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export default function NewPurchasePage() {
  const [suppliers, setSuppliers] = useState([]);
  const [meds, setMeds] = useState([]);
  const [supplierId, setSupplierId] = useState("");
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  // histori
  const [showHistory, setShowHistory] = useState(false);
  const [historyDate, setHistoryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyErr, setHistoryErr] = useState("");
  const [history, setHistory] = useState([]);

  // detail modal
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailErr, setDetailErr] = useState("");
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    (async () => {
      const [s, m] = await Promise.all([
        fetch("/api/suppliers?page=1&pageSize=1000").then((r) => r.json()),
        fetch("/api/medicines?page=1&pageSize=1000").then((r) => r.json()),
      ]);
      setSuppliers(s.items || []);
      setMeds(m.items || []);
    })();
  }, []);

  const total = useMemo(
    () => items.reduce((a, it) => a + (Number(it.price) || 0) * (Number(it.qty) || 0), 0),
    [items]
  );

  function addItem() {
    if (!supplierId) {
      alert("Pilih supplier terlebih dahulu.");
      return;
    }
    if (meds.length === 0) return;
    setItems([...items, { medicine_id: meds[0].id, qty: 1, price: Number(meds[0].price) || 0 }]);
  }

  function updateItem(i, patch) {
    setItems(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  }

  function removeItem(i) {
    setItems(items.filter((_, idx) => idx !== i));
  }

  async function submit() {
    setErr("");
    if (!supplierId) { alert("Pilih supplier terlebih dahulu."); return; }
    if (items.length === 0) { alert("Tambah minimal 1 item."); return; }

    setLoading(true);
    const res = await fetch("/api/purchases", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ supplier_id: supplierId, items }),
    });
    setLoading(false);

    const j = await res.json().catch(() => ({}));
    if (!res.ok) { setErr(j.message || "Gagal simpan"); return; }

    setItems([]);
    setSupplierId("");
    alert("Pembelian tersimpan. Stok otomatis bertambah.");

    if (showHistory) {
      fetchHistory(historyDate);
    }
  }

  async function fetchHistory(date) {
    setHistoryErr("");
    setHistoryLoading(true);
    const res = await fetch(`/api/purchases/history?date=${encodeURIComponent(date)}`);
    setHistoryLoading(false);

    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setHistoryErr(j.message || "Gagal memuat histori pembelian");
      setHistory([]);
      return;
    }
    setHistory(j.items || []);
  }

  async function openDetail(purchaseId) {
    setDetailErr("");
    setDetailLoading(true);
    setDetailOpen(true);

    const res = await fetch(`/api/purchases/detail?id=${encodeURIComponent(purchaseId)}`);
    setDetailLoading(false);

    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setDetailErr(j.message || "Gagal memuat detail");
      setDetail(null);
      return;
    }
    setDetail(j);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Transaksi Pembelian" />
        <CardBody className="space-y-3">
          <div className="grid md:grid-cols-3 gap-3">
            <div>
              <Label>Supplier</Label>
              <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
                <option value="">-- pilih --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-2 flex items-end gap-2">
              <Button type="button" onClick={addItem}>+ Tambah Item</Button>
              <div className="text-sm text-slate-600">
                Total: <b>Rp{total.toLocaleString("id-ID")}</b>
              </div>
            </div>
          </div>

          <div className="overflow-auto rounded-2xl border">
            <table className="min-w-full">
              <thead>
                <tr><Th>Obat</Th><Th>Qty</Th><Th>Harga beli</Th><Th>Subtotal</Th><Th>Aksi</Th></tr>
              </thead>
              <tbody>
                {items.map((it, i) => {
                  const subtotal = (Number(it.qty) || 0) * (Number(it.price) || 0);
                  return (
                    <tr key={i}>
                      <Td>
                        <Select
                          value={it.medicine_id}
                          onChange={(e) => {
                            const id = Number(e.target.value);
                            const m = meds.find((x) => x.id === id);
                            updateItem(i, { medicine_id: id, price: Number(m?.price) || 0 });
                          }}
                        >
                          {meds.map((m) => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                          ))}
                        </Select>
                      </Td>
                      <Td>
                        <Input
                          type="number"
                          min="1"
                          value={it.qty}
                          onChange={(e) => updateItem(i, { qty: e.target.value })}
                        />
                      </Td>
                      <Td>
                        <Input
                          type="number"
                          min="0"
                          value={it.price}
                          onChange={(e) => updateItem(i, { price: e.target.value })}
                        />
                      </Td>
                      <Td>Rp{subtotal.toLocaleString("id-ID")}</Td>
                      <Td>
                        <button className="text-sm underline text-red-600" onClick={() => removeItem(i)}>
                          Hapus
                        </button>
                      </Td>
                    </tr>
                  );
                })}
                {items.length === 0 ? (
                  <tr><Td colSpan={5}><div className="py-6 text-center text-slate-500">Belum ada item</div></Td></tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {err ? <div className="text-sm text-red-600">{err}</div> : null}

          <div className="flex flex-wrap gap-2">
            <Button disabled={loading} onClick={submit}>
              {loading ? "Menyimpan..." : "Simpan Pembelian"}
            </Button>

            <Button
              type="button"
              className="bg-slate-100 text-slate-900 hover:bg-slate-200"
              onClick={() => {
                const next = !showHistory;
                setShowHistory(next);
                if (!showHistory) fetchHistory(historyDate);
              }}
            >
              {showHistory ? "Tutup Histori" : "Histori Pembelian"}
            </Button>
          </div>
        </CardBody>
      </Card>

      {showHistory ? (
        <Card>
          <CardHeader title="Histori Pembelian" subtitle="Pilih tanggal untuk melihat histori pembelian." />
          <CardBody className="space-y-3">
            <div className="flex flex-col md:flex-row md:items-end gap-2">
              <div>
                <Label>Tanggal</Label>
                <Input
                  type="date"
                  value={historyDate}
                  onChange={(e) => setHistoryDate(e.target.value)}
                />
              </div>
              <Button
                type="button"
                disabled={historyLoading}
                onClick={() => fetchHistory(historyDate)}
              >
                {historyLoading ? "Mencari..." : "Cari"}
              </Button>
            </div>

            {historyErr ? <div className="text-sm text-red-600">{historyErr}</div> : null}

            <Table>
              <table className="min-w-full">
                <thead>
                  <tr><Th>ID</Th><Th>Tanggal</Th><Th>Supplier</Th><Th>Total</Th><Th>Aksi</Th></tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id}>
                      <Td>{h.id}</Td>
                      <Td>{toISODate(h.date)}</Td>
                      <Td>{h.supplier_name}</Td>
                      <Td>Rp{Number(h.total || 0).toLocaleString("id-ID")}</Td>
                      <Td>
                        <button className="text-sm underline" onClick={() => openDetail(h.id)}>
                          Lihat Detail
                        </button>
                      </Td>
                    </tr>
                  ))}
                  {history.length === 0 ? (
                    <tr><Td colSpan={5}><div className="py-6 text-center text-slate-500">Tidak ada histori pada tanggal ini</div></Td></tr>
                  ) : null}
                </tbody>
              </table>
            </Table>
          </CardBody>
        </Card>
      ) : null}

      {detailOpen ? (
        <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4">
          <div className="w-full max-w-2xl">
            <Card>
              <CardHeader title="Detail Pembelian" subtitle="Rincian item per transaksi" />
              <CardBody className="space-y-3">
                <div className="flex justify-end">
                  <button
                    className="text-sm underline"
                    onClick={() => { setDetailOpen(false); setDetail(null); setDetailErr(""); }}
                  >
                    Tutup
                  </button>
                </div>

                {detailLoading ? (
                  <div className="text-sm text-slate-600">Memuat detail...</div>
                ) : detailErr ? (
                  <div className="text-sm text-red-600">{detailErr}</div>
                ) : detail?.purchase ? (
                  <>
                    <div className="text-sm text-slate-700">
                      <div><b>ID:</b> {detail.purchase.id}</div>
                      <div><b>Tanggal:</b> {toISODate(detail.purchase.date)}</div>
                      <div><b>Supplier:</b> {detail.purchase.supplier_name}</div>
                      <div><b>Total:</b> Rp{Number(detail.purchase.total || 0).toLocaleString("id-ID")}</div>
                    </div>

                    <Table>
                      <table className="min-w-full">
                        <thead>
                          <tr><Th>Obat</Th><Th>Kode</Th><Th>Qty</Th><Th>Harga</Th><Th>Subtotal</Th></tr>
                        </thead>
                        <tbody>
                          {(detail.items || []).map((it) => {
                            const subtotal = (Number(it.qty) || 0) * (Number(it.price) || 0);
                            return (
                              <tr key={it.id}>
                                <Td>{it.medicine_name}</Td>
                                <Td>{it.medicine_code}</Td>
                                <Td>{it.qty}</Td>
                                <Td>Rp{Number(it.price || 0).toLocaleString("id-ID")}</Td>
                                <Td>Rp{subtotal.toLocaleString("id-ID")}</Td>
                              </tr>
                            );
                          })}
                          {(detail.items || []).length === 0 ? (
                            <tr><Td colSpan={5}><div className="py-6 text-center text-slate-500">Tidak ada item</div></Td></tr>
                          ) : null}
                        </tbody>
                      </table>
                    </Table>
                  </>
                ) : (
                  <div className="text-sm text-slate-600">Data tidak ditemukan.</div>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}
