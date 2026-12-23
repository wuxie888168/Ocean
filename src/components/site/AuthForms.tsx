"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { Dictionary } from "@/lib/i18n";

function useAuthState() {
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [preview, setPreview] = useState("");
  const [pending, setPending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  return { error, setError, info, setInfo, preview, setPreview, pending, setPending, cooldown, setCooldown };
}

function useCooldown(cooldown: number, setCooldown: (value: number | ((prev: number) => number)) => void) {
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown, setCooldown]);
}

async function requestCode(
  email: string,
  purpose: "login" | "register" | "reset",
  dict: Dictionary,
  state: ReturnType<typeof useAuthState>,
  fillCode: (code: string) => void,
) {
  state.setError("");
  state.setInfo("");
  if (!email || !email.includes("@")) {
    state.setError(dict.needEmail);
    return;
  }
  try {
    const data = await api<{ preview?: string; delivered?: boolean }>("/api/auth/send-code", {
      method: "POST",
      body: JSON.stringify({ email, purpose }),
    });
    if (data.preview) {
      state.setPreview(data.preview);
      fillCode(data.preview);
      state.setInfo(`${dict.codePreview}: ${data.preview}`);
    } else {
      state.setPreview("");
      state.setInfo(dict.codeSent);
    }
    state.setCooldown(60);
  } catch (err) {
    state.setError(err instanceof Error ? err.message : "Failed");
  }
}

function CodeFields({
  dict,
  code,
  setCode,
  cooldown,
  preview,
  onSend,
}: {
  dict: Dictionary;
  code: string;
  setCode: (value: string) => void;
  cooldown: number;
  preview: string;
  onSend: () => void;
}) {
  return (
    <>
      <div className="field">
        <label>{dict.fields.code}</label>
        <div className="code-row">
          <input name="code" value={code} onChange={(e) => setCode(e.target.value)} required inputMode="numeric" />
          <button type="button" className="secondary" onClick={onSend} disabled={cooldown > 0}>
            {cooldown > 0 ? `${dict.resendIn} ${cooldown}s` : dict.sendCode}
          </button>
        </div>
      </div>
      {preview ? (
        <div className="notice ok code-preview">
          <div>{dict.codeHint}</div>
          <b>{preview}</b>
        </div>
      ) : null}
    </>
  );
}

export function LoginForm({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const state = useAuthState();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  useCooldown(state.cooldown, state.setCooldown);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        state.setPending(true);
        state.setError("");
        try {
          await api("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password, code }),
          });
          const next = new URLSearchParams(window.location.search).get("next");
          router.push(next && next.startsWith("/") ? next : "/member");
          router.refresh();
        } catch (err) {
          state.setError(err instanceof Error ? err.message : "Failed");
        } finally {
          state.setPending(false);
        }
      }}
    >
      <p className="muted smalltext">{dict.demoAccounts}</p>
      <div className="field">
        <label>{dict.fields.email}</label>
        <input name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label>{dict.fields.password}</label>
        <input name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <CodeFields
        dict={dict}
        code={code}
        setCode={setCode}
        cooldown={state.cooldown}
        preview={state.preview}
        onSend={() => requestCode(email, "login", dict, state, setCode)}
      />
      {state.error ? <div className="notice error">{state.error}</div> : null}
      {state.info && !state.preview ? <div className="notice">{state.info}</div> : null}
      <div className="auth-actions">
        <button disabled={state.pending}>{dict.signIn}</button>
        <Link className="btn secondary" href="/register">
          {dict.register}
        </Link>
        <Link className="btn secondary" href="/forgot-password">
          {dict.forgot}
        </Link>
      </div>
    </form>
  );
}

export function RegisterForm({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const state = useAuthState();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  useCooldown(state.cooldown, state.setCooldown);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        state.setPending(true);
        state.setError("");
        try {
          await api("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password, code }),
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
        <input name="name" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label>{dict.fields.email}</label>
        <input name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label>{dict.fields.password}</label>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <CodeFields
        dict={dict}
        code={code}
        setCode={setCode}
        cooldown={state.cooldown}
        preview={state.preview}
        onSend={() => requestCode(email, "register", dict, state, setCode)}
      />
      {state.error ? <div className="notice error">{state.error}</div> : null}
      {state.info && !state.preview ? <div className="notice">{state.info}</div> : null}
      <button disabled={state.pending}>{dict.register}</button>
    </form>
  );
}

export function ForgotForm({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const state = useAuthState();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  useCooldown(state.cooldown, state.setCooldown);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        state.setPending(true);
        state.setError("");
        try {
          await api("/api/auth/reset", {
            method: "POST",
            body: JSON.stringify({ email, code, password }),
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
        <input name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <CodeFields
        dict={dict}
        code={code}
        setCode={setCode}
        cooldown={state.cooldown}
        preview={state.preview}
        onSend={() => requestCode(email, "reset", dict, state, setCode)}
      />
      <div className="field">
        <label>{dict.fields.newPassword}</label>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {state.error ? <div className="notice error">{state.error}</div> : null}
      {state.info && !state.preview ? <div className="notice">{state.info}</div> : null}
      <button disabled={state.pending}>{dict.resetPassword}</button>
    </form>
  );
}
