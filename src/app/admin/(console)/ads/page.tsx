import { SettingsForm } from "@/components/admin/SettingsForm";

export default function Page() {
  return (
    <SettingsForm
      settingKey="ads"
      fields={[
        { key: "homeBanner", label: "首页广告文案" },
        { key: "homeBannerLink", label: "首页广告链接" },
        { key: "listBanner", label: "列表广告文案" },
        { key: "listBannerLink", label: "列表广告链接" },
      ]}
    />
  );
}
