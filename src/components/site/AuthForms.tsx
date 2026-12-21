"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

function useAuthState() {
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [pending, setPending] = useState(false);
  return { error, setError, info, setInfo, pending, setPending };
}

export function LoginForm({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const state = useAuthState();

  async function sendCode(email: string) {
    state.setError("");
    try {
      const data = await api<{ preview?: string }>("/api/auth/send-code", {
        method: "POST",
        body: JSON.stringify({ email, purpose: "login" }),
      });
      state.setInfo(data.preview ? `DEV CODE: ${data.preview}` : dict.sendCode);
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Failed");
    }
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        state.setPending(true);
        state.setError("");
        try {
          await api("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({
              email: form.get("email"),
              password: form.get("password"),
              code: form.get("code"),
            }),
          });
          router.push("/member");
          router.refresh();
        } catch (err) {
          state.setError(err instanceof Error ? err.message : "Failed");
        } finally {
          state.setPending(false);
        }
      }}
    >
      <div className="field">
        <label>{dict.fields.email}</label>
        <input name="email" type="email" required />
      </div>
      <div className="field">
        <label>{dict.fields.password}</label>
        <input name="password" type="password" required />
      </div>
      <div className="field">
        <label>{dict.fields.code}</label>
        <div className="code-row">
          <input name="code" />
          <button
            type="button"
            className="secondary"
            onClick={(e) => {
              const form = (e.currentTarget.closest("form") as HTMLFormElement) || undefined;
              const email = String(new FormData(form).get("email") || "");
              sendCode(email);
            }}
          >
            {dict.sendCode}
          </button>
        </div>
      </div>
      {state.error ? <div className="notice error">{state.error}</div> : null}
      {state.info ? <div className="notice">{state.info}</div> : null}
      <button disabled={state.pending}>{dict.signIn}</button>{" "}
      <Link className="btn secondary" href="/register">
        {dict.register}
      </Link>{" "}
      <Link className="btn secondary" href="/forgot-password">
        {dict.forgot}
      </Link>
    </form>
  );
}

export function RegisterForm({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const state = useAuthState();
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        state.setPending(true);
        state.setError("");
        try {
          await api("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({
              name: form.get("name"),
              email: form.get("email"),
              password: form.get("password"),
              code: form.get("code"),
            }),
          });
          router.push("/member");
          router.refresh();
        } catch (err) {
          state.setError(err instanceof Error ? err.message : "Failed");
        } finally {
          state.setPending(false);
        }
      }}
    >
      <div className="field">
        <label>{dict.fields.name}</label>
        <input name="name" required />
      </div>
      <div className="field">
        <label>{dict.fields.email}</label>
        <input name="email" type="email" required />
      </div>
      <div className="field">
        <label>{dict.fields.password}</label>
        <input name="password" type="password" required minLength={6} />
      </div>
      <div className="field">
        <label>{dict.fields.code}</label>
        <div className="code-row">
          <input name="code" />
          <button
            type="button"
            className="secondary"
            onClick={async (e) => {
              const form = e.currentTarget.closest("form") as HTMLFormElement;
              const email = String(new FormData(form).get("email") || "");
              try {
                const data = await api<{ preview?: string }>("/api/auth/send-code", {
                  method: "POST",
                  body: JSON.stringify({ email, purpose: "register" }),
                });
                state.setInfo(data.preview ? `DEV CODE: ${data.preview}` : dict.sendCode);
              } catch (err) {
                state.setError(err instanceof Error ? err.message : "Failed");
              }
            }}
          >
            {dict.sendCode}
          </button>
        </div>
      </div>
      {state.error ? <div className="notice error">{state.error}</div> : null}
      {state.info ? <div className="notice">{state.info}</div> : null}
      <button disabled={state.pending}>{dict.register}</button>
    </form>
  );
}

export function ForgotForm({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const state = useAuthState();
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        state.setPending(true);
        try {
          await api("/api/auth/reset", {
            method: "POST",
            body: JSON.stringify({
              email: form.get("email"),
              code: form.get("code"),
              password: form.get("password"),
            }),
          });
          router.push("/login");
        } catch (err) {
          state.setError(err instanceof Error ? err.message : "Failed");
        } finally {
          state.setPending(false);
        }
      }}
    >
      <div className="field">
        <label>{dict.fields.email}</label>
        <input name="email" type="email" required />
      </div>
      <div className="field">
        <label>{dict.fields.code}</label>
        <div className="code-row">
          <input name="code" required />
          <button
            type="button"
            className="secondary"
            onClick={async (e) => {
              const form = e.currentTarget.closest("form") as HTMLFormElement;
              const email = String(new FormData(form).get("email") || "");
              try {
                const data = await api<{ preview?: string }>("/api/auth/send-code", {
                  method: "POST",
                  body: JSON.stringify({ email, purpose: "reset" }),
                });
                state.setInfo(data.preview ? `DEV CODE: ${data.preview}` : dict.sendCode);
              } catch (err) {
                state.setError(err instanceof Error ? err.message : "Failed");
              }
            }}
          >
            {dict.sendCode}
          </button>
        </div>
      </div>
      <div className="field">
        <label>{dict.fields.newPassword}</label>
        <input name="password" type="password" required minLength={6} />
      </div>
      {state.error ? <div className="notice error">{state.error}</div> : null}
      {state.info ? <div className="notice">{state.info}</div> : null}
      <button disabled={state.pending}>{dict.reset}</button>
    </form>
  );
}
