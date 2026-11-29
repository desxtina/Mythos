import React from "react";
import { Link } from "react-router-dom";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="space-y-2">
        <div className="text-sm text-zinc-400">
          <Link className="underline" to="/">Home</Link> / Account
        </div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {subtitle && <p className="text-zinc-300">{subtitle}</p>}
      </div>

      <div className="rounded border border-zinc-800 bg-zinc-900/40 p-4 sm:p-6">
        {children}
      </div>
    </div>
  );
}
