"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "./ui";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/medicines", label: "Obat" },
  { href: "/suppliers", label: "Supplier" },
  { href: "/purchases/new", label: "Pembelian" },
  { href: "/sales/new", label: "Penjualan" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="border-b border-white/60 bg-white/60 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <Link href="/dashboard" className="font-extrabold text-slate-900">
          Manajemen Apotek Digital
        </Link>

        <div className="flex-1" />

        <div className="hidden md:flex gap-2">
          {links.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + "/") || pathname.startsWith(l.href);

            return (
              <Link
                key={l.href}
                href={l.href}
                className={
                  "px-4 py-2 rounded-full text-sm font-semibold transition " +
                  (active
                    ? "bg-gradient-to-r from-[#FFB35A] to-[#F47B20] text-white shadow-[0_12px_30px_rgba(244,123,32,0.22)]"
                    : "text-slate-700 hover:text-[#F28A2E] hover:bg-white/70 border border-transparent")
                }
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Logout ikut tema orange (jangan override bg-slate lagi) */}
        <Button onClick={logout} className="px-5 py-2">
          Logout
        </Button>
      </div>
    </div>
  );
}
