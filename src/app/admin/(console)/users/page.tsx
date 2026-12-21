"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type User = { id: string; name: string; email: string; role: string };

export default function Page() {
  const [rows, setRows] = useState<User[]>([]);
  const [error, setError] = useState("");

  async function load() {
    setRows(await api<User[]>("/api/admin/users"));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  return (
    <div className="panel">
      {error ? <div className="notice error">{error}</div> : null}
      <form
        className="toolbar"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          await api("/api/admin/users", {
            method: "POST",
            body: JSON.stringify({
              name: form.get("name"),
              email: form.get("email"),
              password: form.get("password"),
              role: form.get("role"),
            }),
          });
          e.currentTarget.reset();
          await load();
        }}
      >
        <input name="name" placeholder="姓名" required />
        <input name="email" placeholder="邮箱" required />
        <input name="password" placeholder="密码" required />
        <select name="role" defaultValue="EDITOR">
          <option value="ADMINISTRATOR">Administrator</option>
          <option value="EDITOR">Editor</option>
          <option value="CUSTOMER_SERVICE">Customer Service</option>
        </select>
        <button>新增账号</button>
      </form>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>姓名</th>
              <th>邮箱</th>
              <th>角色</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.email}</td>
                <td>{row.role}</td>
                <td>
                  <button
                    className="small secondary"
                    onClick={async () => {
                      await api(`/api/admin/users/${row.id}`, { method: "DELETE" });
                      await load();
                    }}
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="notice">Administrator 可管理全部模块；Editor 管理内容与媒体；Customer Service 处理询价与会员。</div>
    </div>
  );
}
