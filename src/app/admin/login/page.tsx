import { redirect } from "next/navigation";
import Wordmark from "@/components/Wordmark";
import { firstTooShort, isAdmin, loginReady } from "@/lib/server/auth";
import { login } from "../actions";
import SayForm from "../SayForm";
import s from "../admin.module.css";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const ready = await loginReady();
  return (
    <main className={s.login}>
      <Wordmark full eager className={s.loginWord} />
      <h1>الداشبورد</h1>
      {ready ? (
        <SayForm action={login} button="دخول">
          <label>
            كلمة السر
            <input name="password" type="password" autoComplete="current-password" required dir="ltr" />
          </label>
        </SayForm>
      ) : (
        <p>{(await firstTooShort()) ? "كلمة السر اللي على Vercel (ADMIN_PASSWORD) أقصر من ٨ حروف. طوّلها واعمل Redeploy." : "الداشبورد لسه محتاجة قاعدة بيانات وكلمة سر على Vercel."}</p>
      )}
    </main>
  );
}
