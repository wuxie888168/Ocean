import { CLASS_SOCIETIES, FLAGS, BUILD_PLACES, NAV_AREAS } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";

export function FilterBar({
  dict,
  action,
  values,
}: {
  dict: Dictionary;
  action: string;
  values: Record<string, string | undefined>;
  types?: Array<{ slug: string; name: string }>;
}) {
  return (
    <form action={action} method="get">
      {values.kind ? <input type="hidden" name="kind" value={values.kind} /> : null}
      {values.scope ? <input type="hidden" name="scope" value={values.scope} /> : null}
      {values.type ? <input type="hidden" name="type" value={values.type} /> : null}
      <div className="filter-bar">
        <input name="q" placeholder={dict.searchPlaceholder} defaultValue={values.q || ""} />
        <input name="yearFrom" placeholder={dict.fields.yearFrom} defaultValue={values.yearFrom || ""} />
        <input name="yearTo" placeholder={dict.fields.yearTo} defaultValue={values.yearTo || ""} />
        <select name="class" defaultValue={values.class || ""}>
          <option value="">{dict.fields.classSociety}</option>
          {CLASS_SOCIETIES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select name="flag" defaultValue={values.flag || ""}>
          <option value="">{dict.fields.flag}</option>
          {FLAGS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select name="place" defaultValue={values.place || ""}>
          <option value="">{dict.fields.buildPlace}</option>
          {BUILD_PLACES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <input name="dwtMin" placeholder={dict.fields.dwtMin} defaultValue={values.dwtMin || ""} />
        <input name="dwtMax" placeholder={dict.fields.dwtMax} defaultValue={values.dwtMax || ""} />
        <select name="area" defaultValue={values.area || ""}>
          <option value="">{dict.fields.area}</option>
          {NAV_AREAS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <div className="filter-actions">
        <a className="btn secondary" href={action}>
          {dict.reset}
        </a>
        <button className="orange" type="submit">
          {dict.filter}
        </button>
      </div>
    </form>
  );
}
