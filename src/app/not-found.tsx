import Link from "next/link";
import SiteShell from "@/components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell>
    <section className="wrap" style={{ minHeight: "80svh", display: "grid", alignContent: "center", gap: 28, paddingTop: "var(--header)" }}>
      <h1 style={{ fontFamily: "var(--f-sign)", fontWeight: 700, fontSize: "clamp(64px, 12vw, 180px)", lineHeight: 1.2 }}>
        الصفحة دي <span style={{ color: "var(--red)" }}>خلصت.</span>
      </h1>
      <p style={{ color: "var(--mute)", maxWidth: "40ch" }}>اللينك ده مش موجود أو اتشال. ارجع للرئيسية وشوف الشغل من هناك.</p>
      <div>
        <Link href="/" className="btn btn-paper">
          الرئيسية
        </Link>
      </div>
    </section>
    </SiteShell>
  );
}
