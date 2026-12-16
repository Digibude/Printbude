"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function Uploader({ token, itemId }: { token: string; itemId: string }) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const router = useRouter();

  function upload(file: File) {
    setError("");
    const fd = new FormData();
    fd.append("token", token); fd.append("itemId", itemId); fd.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      setProgress(null);
      if (xhr.status >= 200 && xhr.status < 300) router.refresh();
      else { try { setError(JSON.parse(xhr.responseText).error); } catch { setError("Upload fehlgeschlagen"); } }
    };
    xhr.onerror = () => { setProgress(null); setError("Verbindung unterbrochen"); };
    xhr.send(fd);
  }

  return (
    <div>
      <label
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) upload(f); }}
        className={`block rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition ${drag ? "border-magenta bg-magenta/5" : "border-line hover:border-ink/40 bg-paper"}`}>
        <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.tif,.tiff,.ai,.eps,.svg,.zip"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
        {progress === null
          ? <span className="text-sm"><b>Datei auswählen</b> oder hierher ziehen<br /><span className="text-xs text-muted">PDF/X empfohlen, max. 100 MB</span></span>
          : <span className="text-sm font-semibold">Wird hochgeladen … {progress} %</span>}
      </label>
      {error && <p className="text-sm text-red-700 mt-2">{error}</p>}
    </div>
  );
}
