"use client";

import { useMemo, useState } from "react";
import type React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button, Card, CardBody, CardHeader, Input, Label } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/dashboard";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const title = useMemo(() => (mode === "login" ? "Login" : "Registrasi"), [mode]);
  const subtitle = useMemo(
    () =>
      mode === "login"
        ? "Masuk untuk mengelola apotek"
        : "Daftarkan akun terlebih dahulu untuk melanjutkan",
    [mode]
  );

  function resetMessages() {
    setErr("");
    setInfo("");
  }

  function validateRequired() {
    if (!email.trim() || !password.trim()) {
      setErr("Isi email dan password terlebih dahulu.");
      return false;
    }
    return true;
  }

  async function submitLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    resetMessages();
    if (!validateRequired()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const j = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg = j?.message || "Login gagal";
        const lowered = String(msg).toLowerCase();

        const isNotRegistered =
          lowered.includes("belum terdaftar") ||
          lowered.includes("tidak ditemukan") ||
          lowered.includes("user not found") ||
          lowered.includes("email not found") ||
          lowered.includes("not registered");

        if (isNotRegistered) {
          setErr("Email belum terdaftar. Silakan daftar terlebih dahulu.");
          setMode("register");
          setPassword("");
          return;
        }

        setErr(msg);
        return;
      }

      router.push(from);
    } catch {
      setErr("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  async function submitRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    resetMessages();
    if (!validateRequired()) return;

    setLoading(true);
    try {
      const payload: { email: string; password: string; name?: string } = { email, password };
      if (name.trim()) payload.name = name.trim();

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      const j = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErr(j?.message || "Registrasi gagal");
        return;
      }

      setInfo("Registrasi berhasil. Silakan login.");
      setMode("login");
      setPassword("");
    } catch {
      setErr("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF4EA] px-4 py-10">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center justify-center">
        <Card className="w-full max-w-md rounded-[32px] bg-white/70 shadow-[0_20px_80px_rgba(255,140,0,0.15)] backdrop-blur">
          <CardHeader title={title} subtitle={subtitle} className="pb-2" />
          <CardBody>
            <form
              className="space-y-4"
              onSubmit={mode === "login" ? submitLogin : submitRegister}
            >
              {mode === "register" ? (
                <div>
                  <Label>Nama (opsional)</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama kamu"
                  />
                </div>
              ) : null}

              <div>
                <Label>Email</Label>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contoh: nama@email.com"
                />
              </div>

              <div>
                <Label>Password</Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="password"
                />
              </div>

              {err ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {err}
                </div>
              ) : null}

              {info ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  {info}
                </div>
              ) : null}

              <Button
                disabled={loading}
                className="w-full rounded-full bg-gradient-to-r from-[#FFB35A] to-[#F47B20] py-3 text-white shadow-[0_12px_30px_rgba(244,123,32,0.35)] hover:shadow-[0_16px_40px_rgba(244,123,32,0.45)]"
              >
                {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
              </Button>

              <div className="flex items-center justify-between text-xs text-slate-600">
                {mode === "login" ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      setMode("register");
                      setPassword("");
                    }}
                    className="font-semibold text-[#F28A2E] hover:underline"
                  >
                    Belum punya akun? Daftar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      setMode("login");
                      setPassword("");
                    }}
                    className="font-semibold text-[#F28A2E] hover:underline"
                  >
                    Sudah punya akun? Login
                  </button>
                )}

                <Link href="/" className="hover:underline">
                  Kembali
                </Link>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </main>
  );
}
