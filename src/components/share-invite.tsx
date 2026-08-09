"use client";

import { useState } from "react";

type Props = {
  tripName: string;
  joinCode: string;
  joinPath: string;
};

export function ShareInvite({ tripName, joinCode, joinPath }: Props) {
  const [status, setStatus] = useState<"idle" | "copied" | "shared">("idle");

  async function getJoinUrl() {
    return new URL(joinPath, window.location.origin).toString();
  }

  async function handleShare() {
    const url = await getJoinUrl();
    const shareData = {
      title: `Join ${tripName} on Divvy`,
      text: `Join my trip "${tripName}" on Divvy. Code ${joinCode}`,
      url,
    };

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        setStatus("shared");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("idle");
    }
  }

  async function handleCopy() {
    const url = await getJoinUrl();
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("idle");
    }
  }

  const label =
    status === "copied" ? "Link copied" : status === "shared" ? "Shared" : "Share invite";

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
      <div className="chip text-base">Join code {joinCode}</div>
      <p className="break-all text-sm text-muted sm:text-right">
        Link <span className="font-semibold text-ink">{joinPath}</span>
      </p>
      <div className="flex flex-wrap gap-2 sm:justify-end">
        <button type="button" className="btn btn-primary min-h-11 px-4" onClick={handleShare}>
          {label}
        </button>
        <button type="button" className="btn btn-secondary min-h-11 px-4" onClick={handleCopy}>
          Copy link
        </button>
      </div>
    </div>
  );
}
