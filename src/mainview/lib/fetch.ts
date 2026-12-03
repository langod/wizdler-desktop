import type { FetchResult } from "../../shared/rpc";
import { desktopFetch } from "./rpc";

type FetchOptions = { method?: string; body?: string; headers?: HeadersInit };

function requestParams(url: string, options?: FetchOptions) {
  return {
    url,
    method: options?.method,
    body: options?.body,
    headers: options?.headers ? Array.from(new Headers(options.headers)) : undefined,
  };
}

export async function fetchUrl(url: string, options?: FetchOptions): Promise<string> {
  if (desktopFetch) {
    const result = await desktopFetch(requestParams(url, options));
    if (!result.ok) throw new Error(result.text);
    return result.text;
  }
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  return res.text();
}

export async function fetchUrlWithResponse(url: string, options?: FetchOptions): Promise<FetchResult> {
  if (desktopFetch) {
    return desktopFetch(requestParams(url, options));
  }
  try {
    const res = await fetch(url, options);
    return { text: await res.text(), ok: res.ok };
  } catch (err: unknown) {
    return { text: (err as Error).message, ok: false };
  }
}
