import Link from "next/link";
export default function NotFound() {
  return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-5xl font-extrabold">Fehldruck.</h1><p className="text-muted mt-3">Diese Seite gibt es nicht.</p><Link href="/" className="btn btn-primary mt-8">Zur Startseite</Link></div>;
}
