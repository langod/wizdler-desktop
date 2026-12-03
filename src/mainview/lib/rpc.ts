import { Electroview } from "electrobun/view";
import type { WizdlerRPC } from "../../shared/rpc";

const rpc = window.__electrobun ? Electroview.defineRPC<WizdlerRPC>({
  maxRequestTime: Infinity,
  handlers: { requests: {}, messages: {} },
}) : undefined;

if (rpc) new Electroview({ rpc });

export const desktopFetch = rpc?.request.fetchUrl;
