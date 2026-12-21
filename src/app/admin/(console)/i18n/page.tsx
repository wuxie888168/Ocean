import { SettingsForm } from "@/components/admin/SettingsForm";

export default function Page() {
  return (
    <SettingsForm
      settingKey="i18n"
      fields={[
        { key: "defaultLocale", label: "默认语言 EN / CN / TL" },
        { key: "fallbackNotice", label: "缺失翻译时提示", type: "checkbox" },
      ]}
    />
  );
}
