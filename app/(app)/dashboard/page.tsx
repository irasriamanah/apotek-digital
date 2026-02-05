import dynamic from "next/dynamic";
import Link from "next/link";

const DashboardClient = dynamic(() => import("@/components/dashboard_client"), { ssr: false });

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-extrabold text-slate-900">Dashboard</div>
        </div>

        <div className="flex gap-2">
          <Link
            href="/sales/new"
            className="rounded-full px-5 py-2 font-semibold text-white bg-gradient-to-r from-[#FFB35A] to-[#F47B20] shadow-[0_12px_30px_rgba(244,123,32,0.22)] hover:shadow-[0_16px_40px_rgba(244,123,32,0.30)] transition"
          >
            Penjualan
          </Link>

          <Link
            href="/purchases/new"
            className="rounded-full px-5 py-2 font-semibold text-slate-700 bg-white/70 backdrop-blur border border-white/60 shadow-[0_10px_30px_rgba(255,140,0,0.10)] hover:bg-white transition"
          >
            Pembelian
          </Link>
        </div>
      </div>

      <DashboardClient />
    </div>
  );
}
