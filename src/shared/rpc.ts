export type FetchResult = { text: string; ok: boolean };

export type WizdlerRPC = {
	bun: {
		requests: {
			fetchUrl: {
				params: { url: string; method?: string; body?: string; headers?: [string, string][] };
				response: FetchResult;
			};
		};
		messages: {};
	};
	webview: {
		requests: {};
		messages: {};
	};
};
