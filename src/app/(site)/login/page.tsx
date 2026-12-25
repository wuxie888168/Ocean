import { LoginForm } from "@/components/site/AuthForms";
import { getLocale, t } from "@/lib/i18n";

export default async function LoginPage() {
  const dict = t(await getLocale());
  return (
    <div className="auth-screen">
      <div className="auth-visual" />
      <div className="auth-card">
        <h2>{dict.nav.login}</h2>
        <LoginForm dict={dict} />
      </div>
    </div>
  );
}
