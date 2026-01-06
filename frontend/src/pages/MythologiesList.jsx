import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function MythologiesList() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    api
      .get("/mythologies/")
      .then((res) => {
        if (!alive) return;
        setItems(res.data.results || []);
      })
      .catch((e) => {
        if (!alive) return;
        setErr(e?.message || "Failed to load.");
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Mythologies</h1>
      {err && <div className="rounded border border-red-900 bg-red-950 p-3">{err}</div>}

      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((m) => (
          <li key={m.slug} className="rounded border border-zinc-800 bg-zinc-900/40 p-4">
            <div className="font-medium">{m.title}</div>
            <div className="text-sm text-zinc-400">/{m.slug}</div>
            <Link
              className="mt-3 inline-block text-sm text-zinc-200 underline"
              to={`/m/${m.slug}`}
            >
              Open →
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
