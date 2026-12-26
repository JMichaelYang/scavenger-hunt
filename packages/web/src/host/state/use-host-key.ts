import { useCallback, useEffect, useState } from "react";
import { createHeaders } from "../api/host-client";

const STORAGE_KEY = "host-key";

export function useHostKey() {
  const [hostKey, setHostKey] = useState(() => readLink() ?? read());

  useEffect(() => {
    function takeLink() {
      const linkKey = readLink();
      if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
      if (linkKey === undefined) return;
      setHostKey(linkKey);
      write(linkKey);
    }

    takeLink();
    window.addEventListener("hashchange", takeLink);
    return () => window.removeEventListener("hashchange", takeLink);
  }, []);

  const forgetKey = useCallback(() => {
    setHostKey((current) => (current === hostKey ? undefined : current));
    if (read() === hostKey) write(undefined);
  }, [hostKey]);

  return [hostKey, forgetKey] as const;
}

function readLink(): string | undefined {
  try {
    const linkKey = decodeURIComponent(location.hash.slice(1));
    new Headers(createHeaders(linkKey));
    return linkKey || undefined;
  } catch {
    return undefined;
  }
}

function read(): string | undefined {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

function write(hostKey: string | undefined): void {
  try {
    if (hostKey === undefined) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, hostKey);
  } catch (error) {
    console.warn("This phone can’t remember the host key", error);
  }
}
