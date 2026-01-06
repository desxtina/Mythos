import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Mythos</h1>
      <p className="text-zinc-300">
        Browse mythologies, categories, and articles.
      </p>
      <Link
        to="/mythologies"
        className="inline-block rounded bg-zinc-100 px-4 py-2 text-zinc-900 font-medium"
      >
        Start browsing
      </Link>
    </div>
  );
}
