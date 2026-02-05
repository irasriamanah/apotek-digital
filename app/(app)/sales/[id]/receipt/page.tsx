"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button, Card, CardBody, CardHeader } from "@/components/ui";

export default function ReceiptPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/sales/${id}`);
      if (!res.ok) { setErr("Gagal memuat struk"); return; }
      setData(await res.json());
    })();
  }, [id]);

  function print() { window.print(); }

  if (err) return <div className="text-sm text-red-600">{err}</div>;
  if (!data) return <div className="text-sm text-slate-600">Memuat...</div>;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 print:hidden">
        <Button onClick={()=>router.push("/sales/new")}>+ Penjualan Baru</Button>
        <Button className="bg-slate-100 text-slate-900 hover:bg-slate-200" onClick={print}>Print / Save PDF</Button>
      </div>

      <Card className="max-w-md">
        <CardHeader title="Struk Penjualan" subtitle={"ID: " + data.id} />
        <CardBody>
          <div className="text-sm text-slate-600">Tanggal: {new Date(data.date).toLocaleString("id-ID")}</div>
          <div className="mt-3 border-t pt-3 space-y-2">
            {data.details.map((d) => (
              <div key={d.id} className="flex justify-between text-sm">
                <div>
                  <div className="font-medium">{d.medicine.name}</div>
                  <div className="text-slate-500">{d.qty} x Rp{Number(d.price).toLocaleString("id-ID")}</div>
                </div>
                <div className="font-medium">Rp{(Number(d.price)*d.qty).toLocaleString("id-ID")}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 border-t pt-3 flex justify-between font-bold">
            <div>Total</div>
            <div>Rp{Number(data.total).toLocaleString("id-ID")}</div>
          </div>
          <div className="mt-4 text-center text-xs text-slate-500">
            Terima kasih 🙏
          </div>
        </CardBody>
      </Card>

      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .print\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}
