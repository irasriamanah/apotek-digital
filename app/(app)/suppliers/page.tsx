"use client";
import { useEffect, useState } from "react";
import { Button, Card, CardBody, CardHeader, Input, Label, Th, Td } from "@/components/ui";

const emptyForm = { id: null, name: "", phone: "", address: "" };

export default function SuppliersPage() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], meta: { page: 1, pageSize: 10, total: 0 } });
  const [form, setForm] = useState(emptyForm);
  const [err, setErr] = useState("");

  async function load() {
    const res = await fetch(`/api/suppliers?q=${encodeURIComponent(q)}&page=${page}&pageSize=10`);
    if (!res.ok) {
      setErr("Gagal memuat data");
      return;
    }
    setData(await res.json());
  }
  useEffect(() => {
    load();
  }, [q, page]);

  async function save(e) {
    e.preventDefault();
    setErr("");

    const missing = [];
    if (!form.name.trim()) missing.push("Nama");
    if (!form.phone.trim()) missing.push("Kontak");
    if (!form.address.trim()) missing.push("Alamat");

    if (missing.length) {
      alert("Mohon isi: " + missing.join(", "));
      return;
    }

    const method = form.id ? "PUT" : "POST";
    const url = form.id ? `/api/suppliers/${form.id}` : "/api/suppliers";
    const res = await fetch(url, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      setErr((await res.json().catch(() => ({}))).message || "Gagal simpan");
      return;
    }

    setForm(emptyForm);
    load();
  }

  async function del(id) {
    if (!confirm("Hapus supplier ini?")) return;
    const res = await fetch(`/api/suppliers/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setErr("Gagal hapus");
      return;
    }
    load();
  }

  const totalPages = Math.max(1, Math.ceil(data.meta.total / data.meta.pageSize));

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Manajemen Supplier" />
        <CardBody>
          <form className="grid md:grid-cols-6 gap-3" onSubmit={save}>
            <div className="md:col-span-2">
              <Label>Nama</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Label>Kontak</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Label>Alamat</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>

            <div className="md:col-span-6 flex gap-2">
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

            {err ? <div className="md:col-span-6 text-sm text-red-600">{err}</div> : null}
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Daftar Supplier" />
        <CardBody className="space-y-3">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <Input
              placeholder="Cari nama supplier..."
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
            />
            <div className="text-sm text-slate-600">Total: {data.meta.total}</div>
          </div>

          <div className="overflow-auto rounded-2xl border">
            <table className="min-w-full">
              <thead>
                <tr>
                  <Th>Nama</Th>
                  <Th>Kontak</Th>
                  <Th>Alamat</Th>
                  <Th>Aksi</Th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((s) => (
                  <tr key={s.id}>
                    <Td>{s.name}</Td>
                    <Td>{s.phone}</Td>
                    <Td>{s.address}</Td>
                    <Td>
                      <div className="flex gap-2">
                        <button className="text-sm underline" onClick={() => setForm({ ...s })}>
                          Edit
                        </button>
                        <button className="text-sm underline text-red-600" onClick={() => del(s.id)}>
                          Hapus
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))}
                {data.items.length === 0 ? (
                  <tr>
                    <Td colSpan={4}>
                      <div className="py-6 text-center text-slate-500">Tidak ada data</div>
                    </Td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between">
            <button className="text-sm underline disabled:opacity-40" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Prev
            </button>
            <div className="text-sm text-slate-600">
              Page {page} / {totalPages}
            </div>
            <button className="text-sm underline disabled:opacity-40" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
