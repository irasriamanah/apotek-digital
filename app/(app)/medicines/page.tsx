"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Label,
  Table,
  Th,
  Td,
} from "@/components/ui";

function toISODate(d) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

const emptyForm = {
  id: null,
  code: "",
  name: "",
  category: "",
  cost_price: 0,
  price: 0,
  stock: 0,
  expired_date: "",
};

export default function MedicinesPage() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({
    items: [],
    meta: { page: 1, pageSize: 10, total: 0 },
  });
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [err, setErr] = useState("");

  async function load() {
    setLoading(true);
    setErr("");
    const res = await fetch(
      `/api/medicines?q=${encodeURIComponent(q)}&page=${page}&pageSize=10`
    );
    setLoading(false);

    if (!res.ok) {
      setErr("Gagal memuat data");
      return;
    }

    const j = await res.json();
    setData(j);
  }

  useEffect(() => {
    load();
  }, [q, page]);

  async function save(e) {
    e.preventDefault();
    setErr("");

    // Validasi manual
    const missing = [];
    if (!String(form.code || "").trim()) missing.push("Kode");
    if (!String(form.name || "").trim()) missing.push("Nama");
    if (!String(form.category || "").trim()) missing.push("Kategori");
    if (!form.expired_date) missing.push("Expired Date");

    if (missing.length) {
      alert("Mohon isi: " + missing.join(", "));
      return;
    }

    const payload = {
      id: form.id,
      code: String(form.code || "").trim(),
      name: String(form.name || "").trim(),
      category: String(form.category || "").trim(),
      cost_price: Number(form.cost_price) || 0,
      price: Number(form.price) || 0,
      stock: Number(form.stock) || 0,
      expired_date: form.expired_date,
    };

    const method = form.id ? "PUT" : "POST";
    const url = form.id ? `/api/medicines/${form.id}` : "/api/medicines";

    const res = await fetch(url, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.message || "Gagal simpan");
      return;
    }

    setForm(emptyForm);
    await load();
  }

  function edit(item) {
    setForm({
      id: item.id,
      code: item.code || "",
      name: item.name || "",
      category: item.category || "",
      cost_price: Number(item.cost_price || 0),
      price: Number(item.price || 0),
      stock: Number(item.stock || 0),
      expired_date: toISODate(item.expired_date),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function del(id) {
    if (!confirm("Hapus obat ini?")) return;
    const res = await fetch(`/api/medicines/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.message || "Gagal hapus");
      return;
    }
    await load();
  }

  const totalPages = Math.max(
    1,
    Math.ceil((data?.meta?.total || 0) / (data?.meta?.pageSize || 10))
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Manajemen Obat" />
        <CardBody>
          <form className="grid md:grid-cols-6 gap-3" onSubmit={save}>
            <div className="md:col-span-1">
              <Label>Kode</Label>
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
            </div>

            <div className="md:col-span-2">
              <Label>Nama</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="md:col-span-1">
              <Label>Kategori</Label>
              <Input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>

            <div className="md:col-span-1">
              <Label>Harga Beli (Supplier)</Label>
              <Input
                type="number"
                min="0"
                value={form.cost_price}
                onChange={(e) =>
                  setForm({ ...form, cost_price: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-1">
              <Label>Harga Jual</Label>
              <Input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>

            <div className="md:col-span-1">
              <Label>Stok</Label>
              <Input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>

            <div className="md:col-span-2">
              <Label>Expired Date</Label>
              <Input
                type="date"
                value={form.expired_date}
                onChange={(e) =>
                  setForm({ ...form, expired_date: e.target.value })
                }
              />
            </div>

            <div className="md:col-span-4 flex items-end gap-2">
              <Button type="submit">{form.id ? "Update" : "Tambah"}</Button>

              {form.id ? (
                <Button
                  type="button"
                  className="bg-slate-100 text-slate-900 hover:bg-slate-200"
                  onClick={() => setForm(emptyForm)}
                >
                  Batal
                </Button>
              ) : null}
            </div>

            {err ? (
              <div className="md:col-span-6 text-sm text-red-600">{err}</div>
            ) : null}
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Daftar Obat" />
        <CardBody className="space-y-3">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <Input
              placeholder="Cari (kode/nama/kategori)..."
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
            />
            <div className="text-sm text-slate-600">
              Total: {data?.meta?.total || 0}
            </div>
          </div>

          <Table>
            <table className="min-w-full">
              <thead>
                <tr>
                  <Th>Kode</Th>
                  <Th>Nama</Th>
                  <Th>Kategori</Th>
                  <Th>Harga Beli</Th>
                  <Th>Harga Jual</Th>
                  <Th>Stok</Th>
                  <Th>Expired</Th>
                  <Th>Aksi</Th>
                </tr>
              </thead>
              <tbody>
                {(data.items || []).map((m) => (
                  <tr key={m.id}>
                    <Td>{m.code}</Td>
                    <Td>{m.name}</Td>
                    <Td>{m.category}</Td>
                    <Td>Rp{Number(m.cost_price || 0).toLocaleString("id-ID")}</Td>
                    <Td>Rp{Number(m.price || 0).toLocaleString("id-ID")}</Td>
                    <Td>{m.stock}</Td>
                    <Td>{toISODate(m.expired_date)}</Td>
                    <Td>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="text-sm underline"
                          onClick={() => edit(m)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="text-sm underline text-red-600"
                          onClick={() => del(m.id)}
                        >
                          Hapus
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))}

                {(data.items || []).length === 0 ? (
                  <tr>
                    <Td colSpan={8}>
                      <div className="py-6 text-center text-slate-500">
                        Tidak ada data
                      </div>
                    </Td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </Table>

          <div className="flex items-center justify-between">
            <button
              className="text-sm underline disabled:opacity-40"
              disabled={page <= 1 || loading}
              onClick={() => setPage(page - 1)}
            >
              Prev
            </button>
            <div className="text-sm text-slate-600">
              Page {page} / {totalPages}
            </div>
            <button
              className="text-sm underline disabled:opacity-40"
              disabled={page >= totalPages || loading}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
