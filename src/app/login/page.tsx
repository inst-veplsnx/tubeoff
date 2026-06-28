"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Play } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await fetch(`/api/auth/${mode === "signin" ? "signin" : "signup"}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      setError(j.error || "Something went wrong.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  const field = "w-full px-3 h-11 rounded-lg bg-white/10 border border-white/15 outline-none focus:border-blue-500";

  return (
    <div className="max-w-sm mx-auto px-6 py-16">
      <div className="flex items-center gap-2 text-2xl font-bold justify-center mb-6">
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-600">
          <Play className="w-5 h-5 fill-white text-white" />
        </span>
        Tubeoff
      </div>

      <div className="flex gap-2 mb-5 text-sm">
        {(["signin", "signup"] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setError("");
            }}
            className={`flex-1 h-10 rounded-full ${mode === m ? "bg-white text-black" : "bg-white/10"}`}
          >
            {m === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          autoComplete="username"
          className={field}
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          className={field}
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={busy || !username || !password}
          className="h-11 rounded-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40 font-medium"
        >
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="text-xs text-white/50 mt-4 text-center">
        Local accounts only — passwords are scrypt-hashed in your SQLite file.
      </p>
    </div>
  );
}
