import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";

export default function CategoryBrowse() {
  const { mythSlug, "*": catPath } = useParams();
  const path = catPath || ""; // may be empty if route ever hits base
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    api
      .get(`/mythologies/${encodeURIComponent(mythSlug)}/categories/${encodeURIComponent(path)}/`)
      .then((res) => {
        if (!alive) return;
        setData(res.data);
      })
      .catch((e) => {
        if (!alive) return;
        setErr(e?.message || "Failed to load.");
      });
    return () => {
      alive = false;
    };
  }, [mythSlug, path]);

  if (err) return <div className="rounded border border-red-900 bg-red-950 p-3">{err}</div>;
  if (!data) return <div className="text-zinc-400">Loading…</div>;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-zinc-400">
          <Link className="underline" to={`/m/${mythSlug}`}>Mythology</Link> / {data.path}
        </div>
        <h1 className="text-2xl font-semibold">{data.title}</h1>
        {data.description && <p className="mt-2 text-zinc-300">{data.description}</p>}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-medium">Subcategories</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {(data.children || []).map((c) => (
            <li key={c.path} className="rounded border border-zinc-800 bg-zinc-900/40 p-4">
              <div className="font-medium">{c.title}</div>
              <div className="text-sm text-zinc-400">{c.path}</div>
              <Link className="mt-3 inline-block text-sm underline" to={`/m/${mythSlug}/c/${c.path}`}>
                Open →
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-medium">Articles</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {(data.articles || []).map((a) => (
            <li key={a.slug} className="rounded border border-zinc-800 bg-zinc-900/40 p-4">
              <div className="font-medium">{a.title}</div>
              <div className="text-sm text-zinc-400">{a.slug}</div>
              <Link className="mt-3 inline-block text-sm underline" to={`/m/${mythSlug}/a/${a.slug}`}>
                Read →
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
