import { CLASS_SOCIETIES, FLAGS, BUILD_PLACES, NAV_AREAS } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";

export function FilterBar({
  dict,
  action,
  values,
  types,
}: {
  dict: Dictionary;
  action: string;
  values: Record<string, string | undefined>;
  types: Array<{ slug: string; name: string }>;
}) {
  return (
    <form className="panel" action={action} method="get">
      {values.kind ? <input type="hidden" name="kind" value={values.kind} /> : null}
      {values.scope ? <input type="hidden" name="scope" value={values.scope} /> : null}
      <div className="filter-bar">
        <input name="q" placeholder={dict.searchPlaceholder} defaultValue={values.q || ""} />
        <select name="type" defaultValue={values.type || ""}>
          <option value="">{dict.fields.shipType}</option>
          {types.map((type) => (
            <option key={type.slug} value={type.slug}>
              {type.name}
            </option>
          ))}
        </select>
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
      <button type="submit">{dict.searchShips}</button>
    </form>
  );
}
