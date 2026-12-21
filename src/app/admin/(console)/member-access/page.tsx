import { SettingsForm } from "@/components/admin/SettingsForm";

export default function Page() {
  return (
    <SettingsForm
      settingKey="memberAccess"
      fields={[
        { key: "memberLoginEnabled", label: "启用会员登录", type: "checkbox" },
        { key: "registerEnabled", label: "开放邮箱注册", type: "checkbox" },
        { key: "emailCodeEnabled", label: "邮箱验证码", type: "checkbox" },
        { key: "forceLogin", label: "强制登录", type: "checkbox" },
        { key: "guestViewShips", label: "游客查看船舶", type: "checkbox" },
        { key: "guestViewProducts", label: "游客查看商品", type: "checkbox" },
        { key: "guestInquiry", label: "游客提交询价", type: "checkbox" },
      ]}
    />
  );
}
