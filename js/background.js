chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
	if (request && request.type === "ROUTERLANG_TRANSLATE" && request.text) {
		var targetLang = request.targetLang || "ru";
		var url =
			"https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=" +
			encodeURIComponent(targetLang) +
			"&dt=t&q=" +
			encodeURIComponent(request.text);

		fetch(url)
			.then(function (r) {
				if (!r.ok) throw new Error("HTTP " + r.status);
				return r.json();
			})
			.then(function (data) {
				sendResponse({ ok: true, data: data });
			})
			.catch(function (err) {
				sendResponse({ ok: false, error: String(err) });
			});

		return true;
	}
});
