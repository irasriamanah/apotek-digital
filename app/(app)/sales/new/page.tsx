"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, CardBody, CardHeader, Input, Label, Table, Th, Td } from "@/components/ui";
import { useRouter } from "next/navigation";

function toISODate(d) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}


function SearchSelect({
  value,
  options = [],
  getLabel,
  getValue,
  onChange,
  placeholder = "Cari...",
  disabled = false,
}) {
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const selected = useMemo(() => {
    return options.find((o) => String(getValue(o)) === String(value)) || null;
  }, [options, value, getValue]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return options.slice(0, 30);
    return options
      .filter((o) => getLabel(o).toLowerCase().includes(s))
      .slice(0, 30);
  }, [options, q, getLabel]);

  useEffect(() => {
    function onDocClick(e) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function choose(val) {
    onChange(val);
    setOpen(false);
    setQ("");
    setTimeout(() => inputRef.current?.blur(), 0);
  }

  return (
    <div ref={wrapRef} className="relative w-full">
      <input
        ref={inputRef}
        disabled={disabled}
        value={open ? q : selected ? getLabel(selected) : ""}
        onChange={(e) => {
          setQ(e.target.value);
          if (!open) setOpen(true);
        }}
        onFocus={() => {
          setOpen(true);
          setQ("");
        }}
        placeholder={placeholder}
        className="w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-orange-300 disabled:bg-slate-100"
      />

      {open ? (
        <div className="absolute z-[9999] mt-2 w-full overflow-hidden rounded-xl border bg-white shadow-lg">
          <div className="max-h-60 overflow-auto">
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-slate-500">Tidak ada hasil</div>
            ) : (
              filtered.map((o) => {
                const v = getValue(o);
                return (
                  <button
                    type="button"
                    key={String(v)}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-orange-50"
                    onClick={() => choose(v)}
                  >
                    {getLabel(o)}
                  </button>
                );
              })
            )}
          </div>
          <div className="border-t px-3 py-2 text-xs text-slate-500">
            Menampilkan maks. 30 item (ketik untuk filter)
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function NewSalePage() {
  const router = useRouter();
  const [meds, setMeds] = useState([]);
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ picker obat sebelum ditambah ke tabel
  const [pickedMedId, setPickedMedId] = useState("");

  // history
  const [showHistory, setShowHistory] = useState(false);
  const [historyDate, setHistoryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyErr, setHistoryErr] = useState("");
  const [history, setHistory] = useState([]);

  // detail modal
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailErr, setDetailErr] = useState("");
  const [detail, setDetail] = useState(null); // {sale, items}

  useEffect(() => {
    (async () => {
      const m = await fetch("/api/medicines?page=1&pageSize=1000").then((r) => r.json());
      setMeds(m.items || []);
      setPickedMedId(""); // ✅ selalu kosong saat page dibuka
    })();
  }, []);

  const total = useMemo(() => {
    return items.reduce((a, it) => {
      const med = meds.find((m) => m.id === Number(it.medicine_id));
      const price = Number(med?.price) || 0; // harga jual
      return a + price * (Number(it.qty) || 0);
    }, 0);
  }, [items, meds]);

  function addItem() {
    if (meds.length === 0) return;

    if (!pickedMedId) {
      alert("Cari dan pilih obat dulu, baru klik Tambah Item.");
      return;
    }

    setItems([...items, { medicine_id: Number(pickedMedId), qty: 1 }]);

    // ✅ reset pick biar field kembali kosong
    setPickedMedId("");
  }

  function updateItem(i, patch) {
    setItems(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  }

  function removeItem(i) {
    setItems(items.filter((_, idx) => idx !== i));
  }

  async function fetchHistory(date) {
    setHistoryErr("");
    setHistoryLoading(true);

    const res = await fetch(`/api/sales/history?date=${encodeURIComponent(date)}`);
    setHistoryLoading(false);

    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setHistoryErr(j.message || "Gagal memuat histori penjualan");
      setHistory([]);
      return;
    }
    setHistory(j.items || []);
  }

  async function openDetail(saleId) {
    setDetailErr("");
    setDetailLoading(true);
    setDetailOpen(true);

    const res = await fetch(`/api/sales/detail?id=${encodeURIComponent(saleId)}`);
    setDetailLoading(false);

    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setDetailErr(j.message || "Gagal memuat detail");
      setDetail(null);
      return;
    }
    setDetail(j);
  }

  async function submit() {
    setErr("");

    if (items.length === 0) {
      alert("Tambah minimal 1 item");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/sales", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items }),
    });
    setLoading(false);

    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(j.message || "Gagal simpan");
      return;
    }

    // ✅ reset form supaya kalau user balik ke /sales/new jadi bersih
    setItems([]);
    setPickedMedId("");

    if (showHistory) {
      fetchHistory(historyDate);
    }

    router.push(`/sales/${j.id}/receipt`);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Transaksi Penjualan" />
        <CardBody className="space-y-3">
          {/* ✅ Search bar di samping tombol tambah */}
          <div className="grid md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <Label>Cari Obat</Label>
              <SearchSelect
                value={pickedMedId}
                options={meds}
                getValue={(m) => String(m.id)}
                getLabel={(m) => `${m.name} (stok: ${m.stock})`}
                placeholder="Ketik nama obat..."
                onChange={(val) => setPickedMedId(String(val))}
              />
            </div>

            <div className="flex items-end gap-2">
              <Button type="button" onClick={addItem}>
                + Tambah Item
              </Button>
              <div className="text-sm text-slate-600">
                Total: <b>Rp{total.toLocaleString("id-ID")}</b>
              </div>
            </div>
          </div>

          <div className="overflow-auto rounded-2xl border">
            <table className="min-w-full">
              <thead>
                <tr>
                  <Th>Obat</Th>
                  <Th>Qty</Th>
                  <Th>Harga</Th>
                  <Th>Subtotal</Th>
                  <Th>Aksi</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => {
                  const med = meds.find((m) => m.id === Number(it.medicine_id));
                  const price = Number(med?.price) || 0;
                  const subtotal = price * (Number(it.qty) || 0);
                  return (
                    <tr key={i}>
                      <Td>
                        <div className="text-sm">
                          <div className="font-medium">{med?.name || "-"}</div>
                          <div className="text-xs text-slate-500">
                            {med?.code ? `Kode: ${med.code}` : ""} {med ? `• Stok: ${med.stock}` : ""}
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <Input
                          type="number"
                          min="1"
                          value={it.qty}
                          onChange={(e) => updateItem(i, { qty: e.target.value })}
                        />
                      </Td>
                      <Td>Rp{price.toLocaleString("id-ID")}</Td>
                      <Td>Rp{subtotal.toLocaleString("id-ID")}</Td>
                      <Td>
                        <button
                          type="button"
                          className="text-sm underline text-red-600"
                          onClick={() => removeItem(i)}
                        >
                          Hapus
                        </button>
                      </Td>
                    </tr>
                  );
                })}
                {items.length === 0 ? (
                  <tr>
                    <Td colSpan={5}>
                      <div className="py-6 text-center text-slate-500">Belum ada item</div>
                    </Td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {err ? <div className="text-sm text-red-600">{err}</div> : null}

          <div className="flex flex-wrap gap-2">
            <Button disabled={loading} onClick={submit}>
              {loading ? "Menyimpan..." : "Simpan & Cetak Struk"}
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
              {showHistory ? "Tutup Histori" : "Histori Penjualan"}
            </Button>
          </div>
        </CardBody>
      </Card>

      {showHistory ? (
        <Card>
          <CardHeader title="Histori Penjualan" subtitle="Pilih tanggal untuk melihat histori penjualan." />
          <CardBody className="space-y-3">
            <div className="flex flex-col md:flex-row md:items-end gap-2">
              <div>
                <Label>Tanggal</Label>
                <Input type="date" value={historyDate} onChange={(e) => setHistoryDate(e.target.value)} />
              </div>
              <Button type="button" disabled={historyLoading} onClick={() => fetchHistory(historyDate)}>
                {historyLoading ? "Mencari..." : "Cari"}
              </Button>
            </div>

            {historyErr ? <div className="text-sm text-red-600">{historyErr}</div> : null}

            <Table>
              <table className="min-w-full">
                <thead>
                  <tr>
                    <Th>ID</Th>
                    <Th>Tanggal</Th>
                    <Th>Total</Th>
                    <Th>Aksi</Th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id}>
                      <Td>{h.id}</Td>
                      <Td>{toISODate(h.date)}</Td>
                      <Td>Rp{Number(h.total || 0).toLocaleString("id-ID")}</Td>
                      <Td>
                        <button className="text-sm underline" onClick={() => openDetail(h.id)}>
                          Lihat Detail
                        </button>
                      </Td>
                    </tr>
                  ))}
                  {history.length === 0 ? (
                    <tr>
                      <Td colSpan={4}>
                        <div className="py-6 text-center text-slate-500">Tidak ada histori pada tanggal ini</div>
                      </Td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </Table>
          </CardBody>
        </Card>
      ) : null}

      {/* Modal Detail */}
      {detailOpen ? (
        <div className="fixed inset-0 z-50 bg-black/40 grid place-items-center p-4">
          <div className="w-full max-w-2xl">
            <Card>
              <CardHeader title="Detail Penjualan" subtitle="Rincian item per transaksi" />
              <CardBody className="space-y-3">
                <div className="flex justify-end">
                  <button
                    className="text-sm underline"
                    onClick={() => {
                      setDetailOpen(false);
                      setDetail(null);
                      setDetailErr("");
                    }}
                  >
                    Tutup
                  </button>
                </div>

                {detailLoading ? (
                  <div className="text-sm text-slate-600">Memuat detail...</div>
                ) : detailErr ? (
                  <div className="text-sm text-red-600">{detailErr}</div>
                ) : detail?.sale ? (
                  <>
                    <div className="text-sm text-slate-700">
                      <div><b>ID:</b> {detail.sale.id}</div>
                      <div><b>Tanggal:</b> {toISODate(detail.sale.date)}</div>
                      <div><b>Total:</b> Rp{Number(detail.sale.total || 0).toLocaleString("id-ID")}</div>
                    </div>

                    <Table>
                      <table className="min-w-full">
                        <thead>
                          <tr>
                            <Th>Obat</Th>
                            <Th>Kode</Th>
                            <Th>Qty</Th>
                            <Th>Harga</Th>
                            <Th>Subtotal</Th>
                          </tr>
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
                            <tr>
                              <Td colSpan={5}>
                                <div className="py-6 text-center text-slate-500">Tidak ada item</div>
                              </Td>
                            </tr>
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
