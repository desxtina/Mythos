import React from "react";

export function FormField({ label, ...props }) {
  return (
    <label className="block space-y-2">
      <div className="text-sm text-zinc-300">{label}</div>
      <input
        {...props}
        className="w-full rounded border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-zinc-600"
      />
    </label>
  );
}
