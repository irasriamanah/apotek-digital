import Navbar from "@/components/navbar";

export default function AppLayout({ children }) {
  return (
    <div>
      <Navbar />
      <div className="max-w-6xl mx-auto p-4">
        {children}
      </div>
    </div>
  );
}
