import "./globals.css";

export const metadata = {
  title: "Apotek Digital",
  description: "UAS Pemrograman Web - Sistem Manajemen Apotek Digital",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#FFF4EA] text-slate-900">
        {children}
      </body>
    </html>
  );
}
