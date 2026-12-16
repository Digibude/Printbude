export function TextPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-5xl font-extrabold mb-8">{title}</h1>
      <div className="space-y-4 leading-relaxed [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:mt-10 [&_ul]:list-disc [&_ul]:pl-6">{children}</div>
    </div>
  );
}

export function LegalPlaceholder({ what }: { what: string }) {
  return (
    <div className="rounded-2xl border-2 border-magenta bg-magenta/5 p-5">
      <p className="font-bold">Platzhalter: {what}</p>
      <p className="text-sm mt-1">Vor dem Livegang durch rechtssicheren Text ersetzen (Anwalt oder Rechtstexte-Service mit Update-Garantie). Nicht ohne Prüfung veröffentlichen.</p>
    </div>
  );
}
