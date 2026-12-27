import { readContent } from "@/lib/content";
import { requireAdmin } from "@/lib/server/auth";
import { newPassword, savePixels } from "../../actions";
import SayForm from "../../SayForm";
import s from "../../admin.module.css";

export default async function SettingsPage() {
  await requireAdmin();
  const { settings } = await readContent();
  return (
    <div className={s.settings}>
      <h1>الإعدادات</h1>

      <section>
        <h2>أكواد التتبع</h2>
        <p className={s.hint}>كل كود في سطر، لحد ٥ من كل نوع. سيبها فاضية لو مش عايز تتبع.</p>
        <SayForm action={savePixels} button="احفظ الأكواد">
          <label>
            Meta Pixel ID (أرقام بس)
            <textarea name="meta" rows={3} dir="ltr" inputMode="numeric" defaultValue={settings.metaPixels.join("\n")} />
          </label>
          <label>
            TikTok Pixel ID (حروف وأرقام)
            <textarea name="tiktok" rows={3} dir="ltr" defaultValue={settings.tiktokPixels.join("\n")} />
          </label>
        </SayForm>
      </section>

      <section>
        <h2>تغيير كلمة السر</h2>
        <SayForm action={newPassword} button="غيّر كلمة السر">
          <label>
            كلمة السر الحالية
            <input name="current" type="password" autoComplete="current-password" required dir="ltr" />
          </label>
          <label>
            كلمة السر الجديدة (٨ حروف أو أكتر)
            <input name="next" type="password" autoComplete="new-password" minLength={8} required dir="ltr" />
          </label>
          <label>
            الجديدة تاني
            <input name="again" type="password" autoComplete="new-password" minLength={8} required dir="ltr" />
          </label>
        </SayForm>
      </section>
    </div>
  );
}
