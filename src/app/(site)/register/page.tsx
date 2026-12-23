import { RegisterForm } from "@/components/site/AuthForms";
import { getLocale, t } from "@/lib/i18n";

export default async function RegisterPage() {
  const dict = t(await getLocale());
  return (
    <div className="shell">
      <div className="panel narrow">
        <h2>{dict.register}</h2>
        <RegisterForm dict={dict} />
      </div>
    </div>
  );
}
