"use client";
import { useState } from "react";

export async function updatePreference(
  change: { enabled: boolean } | { restaurantId: number; saved: boolean },
) {
  const response = await fetch("/api/preferences", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(change),
  });
  if (response.status === 401) {
    location.assign(
      "/login?next=" + encodeURIComponent(location.pathname + location.search),
    );
    return false;
  }
  if (!response.ok) throw Error("Could not save");
  return true;
}

export function SaveButton({
  id,
  name,
  href,
  saved,
  signedIn,
  onChange,
}: {
  id: number;
  name: string;
  href: string;
  saved: boolean;
  signedIn: boolean;
  onChange?: (saved: boolean) => void;
}) {
  const [local, setLocal] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const active = onChange ? saved : local;
  const label = active
    ? "Remove " + name + " from saved restaurants"
    : "Save " + name;
  const icon = (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      fill={active ? "currentColor" : "none"}
    >
      <path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.7L5 21V4.5a1 1 0 0 1 1-1Z" />
    </svg>
  );
  if (!signedIn)
    return (
      <a
        className="save"
        href={"/login?next=" + encodeURIComponent(href)}
        title="Log in to save"
        aria-label={label + " · Log in to save"}
      >
        {icon} Save
      </a>
    );
  async function toggle() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      if (await updatePreference({ restaurantId: id, saved: !active })) {
        setLocal(!active);
        onChange?.(!active);
      }
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      className="save"
      aria-label={failed ? "Save failed. Retry" : label}
      aria-pressed={active}
      disabled={busy}
      onClick={toggle}
    >
      {icon}
      {failed ? "Retry" : active ? "Saved" : "Save"}
    </button>
  );
}
