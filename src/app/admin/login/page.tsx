"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  return (
    <div className="shell">
      <div className="panel narrow">
        <h2>后台登录</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            try {
              await api("/api/admin/login", {
                method: "POST",
                body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
              });
              router.push("/admin");
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "登录失败");
            }
          }}
        >
          <div className="field">
            <label>邮箱</label>
            <input name="email" type="email" defaultValue="admin@oceanmarine.example" required />
          </div>
          <div className="field">
            <label>密码</label>
            <input name="password" type="password" required />
          </div>
          {error ? <div className="notice error">{error}</div> : null}
          <button>登录后台</button>
        </form>
      </div>
    </div>
  );
}
