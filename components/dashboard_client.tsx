"use client";
import { useEffect, useState } from "react";
import { Card, CardBody, CardHeader } from "./ui";

export default function DashboardClient() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/dashboard");
      if (!res.ok) { setErr("Gagal memuat dashboard"); return; }
      setData(await res.json());
    })();
  }, []);

  if (err) return <div className="text-sm text-red-600">{err}</div>;
  if (!data) return <div className="text-sm text-slate-600">Memuat...</div>;

  return (
    <div className="grid md:grid-cols-4 gap-4">
      <Card>
        <CardHeader title="Total Obat" />
        <CardBody className="text-3xl font-bold">{data.totalMedicines}</CardBody>
      </Card>
      <Card>
        <CardHeader title="Transaksi Hari Ini"/>
        <CardBody className="text-3xl font-bold">{data.todayTransactions}</CardBody>
      </Card>
      <Card className="md:col-span-2">
        <CardHeader title="Alert Stok & Expired" />
        <CardBody className="grid md:grid-cols-2 gap-4">
          <div>
            <div className="font-semibold mb-2">Hampir habis (≤ 5)</div>
            <ul className="text-sm space-y-1">
              {data.lowStock.map((m) => <li key={m.id} className="flex justify-between"><span>{m.name}</span><span className="text-slate-500">{m.stock}</span></li>)}
              {data.lowStock.length === 0 ? <li className="text-slate-500">Aman</li> : null}
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2">Mendekati expired (≤ 30 hari)</div>
            <ul className="text-sm space-y-1">
              {data.expiringSoon.map((m) => <li key={m.id} className="flex justify-between"><span>{m.name}</span><span className="text-slate-500">{m.expired_date.slice(0,10)}</span></li>)}
              {data.expiringSoon.length === 0 ? <li className="text-slate-500">Aman</li> : null}
            </ul>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
