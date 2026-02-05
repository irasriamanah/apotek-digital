import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FFF4EA] px-4 py-10">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center justify-center">
        <div className="w-full rounded-[40px] bg-white/70 p-10 text-center shadow-[0_20px_80px_rgba(255,140,0,0.15)] backdrop-blur">
          <h1 className="text-4xl font-extrabold leading-tight text-[#F28A2E] md:text-6xl">
            Sistem Manajemen <br />
            Apotek Digital
          </h1>

          <Link
            href="/login"
            className="mx-auto mt-10 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#FFB35A] to-[#F47B20] px-12 py-4 text-base font-semibold text-white shadow-[0_12px_30px_rgba(244,123,32,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(244,123,32,0.45)]"
          >
            Mulai
          </Link>
        </div>
      </div>
    </main>
  );
}
