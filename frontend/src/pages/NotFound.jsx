import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Not found</h1>
      <p className="text-zinc-300">This page doesn’t exist.</p>
      <Link className="underline" to="/">Go home</Link>
    </div>
  );
}
