import { listPublished } from "@/lib/content";
import { getLocale, t } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";
import { ConferenceForm } from "@/components/site/ConferenceForm";

export default async function ConferencePage() {
  await guardPublicAccess();
  const locale = await getLocale();
  const dict = t(locale);
  const items = await listPublished("CONFERENCE", locale);
  return (
    <div className="shell">
      <h1>{dict.nav.conference}</h1>
      {items.map((item) => (
        <div className="panel" key={item.id}>
          <h2>{item.displayName}</h2>
          <p className="muted">{item.displaySubtitle}</p>
          <p>{item.displayDescription}</p>
        </div>
      ))}
      <div className="panel">
        <h2>{dict.conferenceRegister}</h2>
        <ConferenceForm dict={dict} />
      </div>
    </div>
  );
}
