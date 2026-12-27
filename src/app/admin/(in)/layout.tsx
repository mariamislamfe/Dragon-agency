import Link from "next/link";
import Wordmark from "@/components/Wordmark";
import { requireAdmin } from "@/lib/server/auth";
import { logout } from "../actions";
import s from "../admin.module.css";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className={s.shell}>
      <header className={s.bar}>
        <Wordmark className={s.word} eager />
        <nav aria-label="الداشبورد">
          <Link href="/admin">الفيديوهات والصور</Link>
          <Link href="/admin/settings">الإعدادات</Link>
          <a href="/" target="_blank">شوف الموقع</a>
        </nav>
        <form action={logout}>
          <button type="submit" className={s.quiet}>خروج</button>
        </form>
      </header>
      <main className={s.main}>{children}</main>
    </div>
  );
}
