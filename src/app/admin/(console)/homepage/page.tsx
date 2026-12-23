import { SettingsForm } from "@/components/admin/SettingsForm";

export default function Page() {
  return (
    <SettingsForm
      settingKey="homepage"
      fields={[
        { key: "bannerTitle", label: "主 Banner 标题" },
        { key: "bannerSubtitle", label: "副标题" },
        { key: "buttonText", label: "主按钮" },
        { key: "buttonLink", label: "按钮链接" },
        { key: "contactBlock", label: "联系区域" },
      ]}
    />
  );
}
