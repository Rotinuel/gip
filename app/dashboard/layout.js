import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-56 border-r border-[var(--color-border)] bg-[var(--color-surface)] p-6 hidden sm:block">
        <div className="font-display font-bold text-lg mb-8">
          Signal<span className="text-[var(--color-gold)]">.</span>
        </div>
        <nav className="space-y-2 text-sm">
          <Link href="/dashboard" className="block py-2 text-[var(--color-text)]">Signals</Link>
          <Link href="/dashboard/billing" className="block py-2 text-[var(--color-text-muted)]">Billing</Link>
        </nav>
        <div className="mt-10">
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 p-6 sm:p-10">{children}</main>
    </div>
  );
}
