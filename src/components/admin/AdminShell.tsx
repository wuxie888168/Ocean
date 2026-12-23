"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { ROLE_MENUS } from "@/lib/constants";
import type { Role } from "@prisma/client";

const MENUS: Array<{ key: string; href: string; label: string; icon: string }> = [
  { key: "dashboard", href: "/admin", label: "数据总览", icon: "▦" },
  { key: "settings", href: "/admin/settings", label: "网站基本设置", icon: "⚙" },
  { key: "homepage", href: "/admin/homepage", label: "首页装修", icon: "▧" },
  { key: "listings", href: "/admin/listings", label: "出售船源", icon: "⚓" },
  { key: "purchases", href: "/admin/purchases", label: "求购审核", icon: "⌕" },
  { key: "newbuilding", href: "/admin/newbuilding", label: "新造船源", icon: "▣" },
  { key: "deals", href: "/admin/deals", label: "成交记录", icon: "▤" },
  { key: "auctions", href: "/admin/auctions", label: "竞价管理", icon: "⚑" },
  { key: "services", href: "/admin/services", label: "服务与服务商", icon: "⚒" },
  { key: "news", href: "/admin/news", label: "新闻资讯", icon: "▤" },
  { key: "conference", href: "/admin/conference", label: "会议内容", icon: "◉" },
  { key: "pages", href: "/admin/pages", label: "单页内容", icon: "☰" },
  { key: "media", href: "/admin/media", label: "媒体资源", icon: "▧" },
  { key: "inquiries", href: "/admin/inquiries", label: "询价管理", icon: "✉" },
  { key: "members", href: "/admin/members", label: "会员管理", icon: "♙" },
  { key: "kyc", href: "/admin/kyc", label: "认证审核", icon: "☑" },
  { key: "ads", href: "/admin/ads", label: "广告位", icon: "▭" },
  { key: "i18n", href: "/admin/i18n", label: "多语言管理", icon: "文" },
  { key: "users", href: "/admin/users", label: "用户权限", icon: "♧" },
  { key: "member-access", href: "/admin/member-access", label: "会员访问权限", icon: "▣" },
];

export function AdminShell({
  children,
  name,
  role,
}: {
  children: React.ReactNode;
  name: string;
  role: Role;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const allowed = ROLE_MENUS[role];
  const current = MENUS.find((item) => item.href === pathname)?.label || "后台";

  return (
    <>
      <header className="site-header">
        <div className="header-inner" style={{ justifyContent: "space-between" }}>
          <Link className="brand-block" href="/admin">
            <div className="brand">OCEAN MARINE</div>
            <div className="subbrand">SHIP TRADING MANAGEMENT PLATFORM</div>
          </Link>
          <div className="top-actions">
            <span className="smalltext">
              {name} · {role}
            </span>
            <Link className="btn secondary" href="/">
              查看前台
            </Link>
            <button
              onClick={async () => {
                await api("/api/admin/logout", { method: "POST" });
                router.push("/admin/login");
                router.refresh();
              }}
            >
              退出
            </button>
          </div>
        </div>
      </header>
      <div className="mobile-nav-head">
        <button className="secondary" onClick={() => setOpen((v) => !v)}>
          ☰ 菜单
        </button>
        <span className="mobile-current">{current}</span>
      </div>
      <div className="admin-shell">
        <aside className={`sidebar ${open ? "mobile-open" : ""}`}>
          <div className="navgroup">Administration</div>
          {MENUS.filter((item) => allowed.includes(item.key)).map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`nav ${pathname === item.href ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </aside>
        <main className="main">
          <div className="toolbar">
            <h1>{current}</h1>
          </div>
          {children}
        </main>
      </div>
    </>
  );
}
