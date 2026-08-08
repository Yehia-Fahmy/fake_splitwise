"use client";

import { useState } from "react";

type Props = {
  tripName: string;
  joinCode: string;
  joinPath: string;
};

type Status = "idle" | "copied" | "shared" | "error";

export function ShareInvite({ tripName, joinCode, joinPath }: Props) {
  const [status, setStatus] = useState<Status>("idle");

  async function getJoinUrl() {
    return new URL(joinPath, window.location.origin).toString();
  }

  function flashStatus(next: Exclude<Status, "idle">, ms = 2000) {
    setStatus(next);
    window.setTimeout(() => setStatus("idle"), ms);
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      flashStatus("copied");
    } catch {
      flashStatus("error", 4000);
    }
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
        flashStatus("shared");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    await copyUrl(url);
  }

  async function handleCopy() {
    const url = await getJoinUrl();
    await copyUrl(url);
  }

  const label =
    status === "copied"
      ? "Link copied"
      : status === "shared"
        ? "Shared"
        : status === "error"
          ? "Couldn't copy"
          : "Share invite";

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
      <div className="chip text-base">Join code {joinCode}</div>
      <p className="break-all text-sm text-muted sm:text-right">
        Link <span className="font-semibold text-ink">{joinPath}</span>
      </p>
      {status === "error" ? (
        <p className="text-sm text-coral sm:text-right" role="status">
          Couldn&apos;t copy — use the link above.
        </p>
      ) : null}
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
