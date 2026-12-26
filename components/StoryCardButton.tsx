"use client";

import { useState } from "react";
import { Download, WhatsApp } from "./icons";

interface StoryCardButtonProps {
  token: string;
  year: number;
  /** "share" opens the native share sheet on phones (falling back to a download). */
  mode?: "share" | "download";
  label?: string;
  className?: string;
  noteClassName?: string;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function StoryCardButton({
  token,
  year,
  mode = "share",
  label,
  className = "btn btn-wa btn-sm",
  noteClassName = "mt-2 text-xs leading-relaxed text-mist",
}: StoryCardButtonProps) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const defaultLabel = mode === "download" ? "Download status card" : "Share WhatsApp status card";
  const Icon = mode === "download" ? Download : WhatsApp;

  async function handleClick() {
    if (busy) return;
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch(`/api/story/${token}`);
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const blob = await res.blob();
      const filename = `dear-${year}-status-card.png`;

      if (mode === "share") {
        const file = new File([blob], filename, { type: blob.type || "image/png" });
        const nav = navigator as Navigator & {
          canShare?: (data: { files?: File[] }) => boolean;
        };
        if (typeof navigator.share === "function" && nav.canShare?.({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: `Dear ${year}`,
              text: `I just sealed a letter to ${year} ✨`,
            });
            return;
          } catch (err) {
            if ((err as { name?: string } | null)?.name === "AbortError") return;
            // Share failed for another reason — fall through to a download.
          }
        }
      }

      triggerDownload(blob, filename);
      setNote("Status card saved — post it to your WhatsApp status ✨");
    } catch {
      setNote("Couldn't create the status card right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={handleClick} disabled={busy} className={className}>
        {busy ? (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/25 border-t-current" />
        ) : (
          <Icon className="h-4 w-4" />
        )}
        {busy ? "Preparing your card…" : (label ?? defaultLabel)}
      </button>
      {note ? (
        <p className={noteClassName} role="status">
          {note}
        </p>
      ) : null}
    </>
  );
}
