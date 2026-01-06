import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";

export default function ArticleDetail() {
  const { mythSlug, articleSlug } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    api
      .get(`/mythologies/${encodeURIComponent(mythSlug)}/articles/${encodeURIComponent(articleSlug)}/`)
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
  }, [mythSlug, articleSlug]);

  if (err) return <div className="rounded border border-red-900 bg-red-950 p-3">{err}</div>;
  if (!data) return <div className="text-zinc-400">Loading…</div>;

  return (
    <div className="space-y-4">
      <div className="text-sm text-zinc-400">
        <Link className="underline" to={`/m/${mythSlug}`}>Mythology</Link>
        {data.category_path ? (
          <>
            {" "} / <Link className="underline" to={`/m/${mythSlug}/c/${data.category_path}`}>Category</Link>
          </>
        ) : null}
      </div>

      <h1 className="text-3xl font-bold">{data.title}</h1>

      {data.body_markdown ? (
        <pre className="whitespace-pre-wrap rounded border border-zinc-800 bg-zinc-900/40 p-4 text-zinc-200">
          {data.body_markdown}
        </pre>
      ) : (
        <div className="text-zinc-400">No content yet.</div>
      )}
    </div>
  );
}
