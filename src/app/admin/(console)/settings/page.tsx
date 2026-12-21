import { SettingsForm } from "@/components/admin/SettingsForm";

export default function Page() {
  return (
    <SettingsForm
      settingKey="site"
      fields={[
        { key: "siteName", label: "网站名称" },
        { key: "brandEn", label: "英文品牌名" },
        { key: "subtitle", label: "网站副标题" },
        { key: "email", label: "公司邮箱" },
        { key: "phone", label: "联系电话" },
        { key: "whatsapp", label: "WhatsApp" },
        { key: "address", label: "公司地址" },
        { key: "seoTitle", label: "SEO 标题" },
        { key: "about", label: "关于我们" },
      ]}
    />
  );
}
