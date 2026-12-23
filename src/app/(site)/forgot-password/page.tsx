import { ForgotForm } from "@/components/site/AuthForms";
import { getLocale, t } from "@/lib/i18n";

export default async function ForgotPage() {
  const dict = t(await getLocale());
  return (
    <div className="shell">
      <div className="panel narrow">
        <h2>{dict.forgot}</h2>
        <ForgotForm dict={dict} />
      </div>
    </div>
  );
}
