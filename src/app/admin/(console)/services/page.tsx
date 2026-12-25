"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import { AdminListBar } from "@/components/admin/AdminListBar";
import { StatusPill } from "@/components/admin/StatusPill";
import {
  PROVIDER_STATUS_LABEL,
  SERVICE_APP_STATUS_LABEL,
  nextProviderStatuses,
  nextServiceAppStatuses,
} from "@/lib/status";

type Data = {
  providers: Array<{
    id: string;
    name: string;
    status: string;
    contactName: string;
    phone: string;
    email: string;
    category: { nameZh: string };
  }>;
  applications: Array<{
    id: string;
    code: string;
    name: string;
    email: string;
    phone: string;
    company: string;
    status: string;
    createdAt: string;
    category: { nameZh: string };
  }>;
};

export default function Page() {
  const [data, setData] = useState<Data | null>(null);
  const [providerStatus, setProviderStatus] = useState("");
  const [appStatus, setAppStatus] = useState("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  async function load() {
    setData(await api<Data>("/api/admin/services"));
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  const providers = useMemo(() => {
    if (!data) return [];
    return data.providers.filter((row) => {
      if (providerStatus && row.status !== providerStatus) return false;
      if (!q.trim()) return true;
      return `${row.name} ${row.category.nameZh} ${row.email}`.toLowerCase().includes(q.trim().toLowerCase());
    });
  }, [data, providerStatus, q]);

  const applications = useMemo(() => {
    if (!data) return [];
    return data.applications.filter((row) => {
      if (appStatus && row.status !== appStatus) return false;
      if (!q.trim()) return true;
      return `${row.code} ${row.name} ${row.email} ${row.category.nameZh}`.toLowerCase().includes(q.trim().toLowerCase());
    });
  }, [data, appStatus, q]);

  async function patch(id: string, body: Record<string, string>, message: string) {
    setBusyId(id);
    setError("");
    try {
      await api(`/api/admin/services/${id}`, { method: "PATCH", body: JSON.stringify(body) });
      setNotice(message);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "状态更新失败");
    } finally {
      setBusyId("");
    }
  }

  if (!data) return <div className="panel">加载中...</div>;

  return (
    <>
      {error ? <div className="notice error">{error}</div> : null}
      {notice ? <div className="notice ok">{notice}</div> : null}
      <div className="panel">
        <h2>服务商</h2>
        <AdminListBar
          tabs={[
            { key: "", label: "全部" },
            { key: "PENDING", label: "待审核" },
            { key: "APPROVED", label: "已通过" },
            { key: "REJECTED", label: "已驳回" },
            { key: "DISABLED", label: "已停用" },
          ]}
          active={providerStatus}
          query={q}
          placeholder="搜索服务商或分类"
          onTab={setProviderStatus}
          onQuery={setQ}
          onSearch={() => undefined}
        />
        <div className="tablewrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>分类</th>
                <th>名称</th>
                <th>联系人</th>
                <th>电话</th>
                <th>邮箱</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {providers.map((row) => (
                <tr key={row.id}>
                  <td>{row.category.nameZh}</td>
                  <td>{row.name}</td>
                  <td>{row.contactName || "-"}</td>
                  <td>{row.phone || "-"}</td>
                  <td>{row.email || "-"}</td>
                  <td>
                    <StatusPill status={row.status} labels={PROVIDER_STATUS_LABEL} />
                  </td>
                  <td>
                    <div className="row-actions">
                      {nextProviderStatuses(row.status).map((next) => (
                        <button
                          key={next}
                          className={`small ${next === "REJECTED" || next === "DISABLED" ? "secondary" : ""}`}
                          disabled={busyId === row.id}
                          onClick={() =>
                            patch(row.id, { providerStatus: next }, `${row.name} 已更新为${PROVIDER_STATUS_LABEL[next]}`)
                          }
                        >
                          {next === "APPROVED" ? "通过" : next === "DISABLED" ? "停用" : PROVIDER_STATUS_LABEL[next]}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!providers.length ? <div className="empty">暂无服务商</div> : null}
        </div>
      </div>
      <div className="panel">
        <h2>服务申请</h2>
        <AdminListBar
          tabs={[
            { key: "", label: "全部" },
            { key: "NEW", label: "新申请" },
            { key: "PROCESSING", label: "处理中" },
            { key: "COMPLETED", label: "已完成" },
            { key: "CLOSED", label: "已关闭" },
          ]}
          active={appStatus}
          query={q}
          placeholder="搜索申请编号或客户"
          onTab={setAppStatus}
          onQuery={setQ}
          onSearch={() => undefined}
        />
        <div className="tablewrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>编号</th>
                <th>分类</th>
                <th>客户</th>
                <th>邮箱</th>
                <th>电话</th>
                <th>日期</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td>{row.category.nameZh}</td>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.phone || "-"}</td>
                  <td>{row.createdAt.slice(0, 10)}</td>
                  <td>
                    <StatusPill status={row.status} labels={SERVICE_APP_STATUS_LABEL} />
                  </td>
                  <td>
                    <div className="row-actions">
                      {nextServiceAppStatuses(row.status).map((next) => (
                        <button
                          key={next}
                          className={`small ${next === "CLOSED" ? "secondary" : ""}`}
                          disabled={busyId === row.id}
                          onClick={() =>
                            patch(
                              row.id,
                              { applicationStatus: next },
                              `${row.code} 已更新为${SERVICE_APP_STATUS_LABEL[next]}`,
                            )
                          }
                        >
                          {SERVICE_APP_STATUS_LABEL[next]}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!applications.length ? <div className="empty">暂无服务申请</div> : null}
        </div>
      </div>
    </>
  );
}
