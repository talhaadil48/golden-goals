"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { login, isAuthenticated } from "../lib/storage";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/dashboard");
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      if (username === "admin" && password === "123456") {
        login();
        router.push("/dashboard");
      } else {
        setError("Invalid username or password.");
        setLoading(false);
      }
    }, 600);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #F7F9F9 0%, #F4EFE6 50%, #9FD6D7 100%)",
      }}
    >
      {/* Background decorative circles */}
      <div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: "#6EC1C3" }}
      />
      <div
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: "#D9A441" }}
      />

      {/* Card */}
      <div
        className="w-full max-w-md rounded-3xl p-8 sm:p-10 relative"
        style={{
          background: "rgba(255,255,255,0.75)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.60)",
          boxShadow:
            "0 8px 40px rgba(110,193,195,0.18), 0 2px 8px rgba(0,0,0,0.06)",
        }}
      >
        {/* Logo / Header */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-3xl mb-4 shadow-lg"
            style={{
              background: "linear-gradient(135deg,#6EC1C3 0%,#D9A441 100%)",
            }}
          >
            G
          </div>
          <h1 className="text-2xl font-bold text-text-dark tracking-tight">
            Golden<span className="text-primary">Goals</span>
          </h1>
          <p className="text-text-medium text-sm mt-1">Admin Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Username */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="username"
              className="text-sm font-medium text-text-dark"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
              className="w-full px-4 py-3 rounded-xl text-text-dark placeholder:text-text-muted outline-none text-sm transition-all"
              style={{
                background: "#F7F9F9",
                border: "1.5px solid #E0E6E8",
                boxShadow:
                  "inset 2px 2px 5px #d0d6d8, inset -2px -2px 5px #ffffff",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#6EC1C3";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "#E0E6E8";
              }}
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-sm font-medium text-text-dark"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full px-4 py-3 pr-12 rounded-xl text-text-dark placeholder:text-text-muted outline-none text-sm transition-all"
                style={{
                  background: "#F7F9F9",
                  border: "1.5px solid #E0E6E8",
                  boxShadow:
                    "inset 2px 2px 5px #d0d6d8, inset -2px -2px 5px #ffffff",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#6EC1C3";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#E0E6E8";
                }}
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary transition-colors"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <p
              className="text-sm px-3 py-2 rounded-lg"
              style={{ background: "#FFF0F0", color: "#C0392B" }}
            >
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all duration-200 mt-1 disabled:opacity-70"
            style={{
              background: loading
                ? "#9FD6D7"
                : "linear-gradient(135deg,#6EC1C3 0%,#5AB0B2 100%)",
              boxShadow: loading
                ? "none"
                : "0 4px 16px rgba(110,193,195,0.45), 3px 3px 6px #d0d6d8, -2px -2px 6px #ffffff",
            }}
            onMouseDown={(e) => {
              (e.currentTarget as HTMLButtonElement).style.boxShadow =
                "inset 3px 3px 6px rgba(0,0,0,0.15)";
            }}
            onMouseUp={(e) => {
              (e.currentTarget as HTMLButtonElement).style.boxShadow =
                "0 4px 16px rgba(110,193,195,0.45), 3px 3px 6px #d0d6d8, -2px -2px 6px #ffffff";
            }}
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-text-muted mt-6">
          Use&nbsp;<span className="font-mono font-medium text-text-medium">admin</span>&nbsp;/&nbsp;<span className="font-mono font-medium text-text-medium">123456</span>
        </p>
      </div>
    </div>
  );
}
