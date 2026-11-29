(function () {
	var host = location.host || "";
	var isPossibleRouter =
		host === "miwifi.com" ||
		host.endsWith(".miwifi.com") ||
		host === "tplogin.cn" ||
		host.endsWith(".tplogin.cn") ||
		host.indexOf("192.168.") === 0 ||
		host.indexOf("10.0.") === 0;

	if (!isPossibleRouter) return;

	chrome.storage.local.get({ rl_enabled: true, rl_lang: "ru" }, function (prefs) {
		if (!prefs.rl_enabled || prefs.rl_lang === "zh-CN") {
			return;
		}

		var targetLang = prefs.rl_lang || "ru";
		var cacheKey = "routerlang_cache_" + targetLang;
		var autoCache = {};
		try {
			autoCache = JSON.parse(localStorage.getItem(cacheKey) || "{}");
		} catch (e) {
			autoCache = {};
		}

		var dictPromise =
			targetLang === "ru"
				? fetch(chrome.runtime.getURL("lang/ru.json")).then(function (r) { return r.json(); })
				: targetLang === "en"
					? fetch(chrome.runtime.getURL("lang/en.json")).then(function (r) { return r.json(); })
					: Promise.resolve({});

		dictPromise
			.then(function (dict) {
				var isTpLink =
					host === "tplogin.cn" ||
					(document.title && document.title.indexOf("TP-LINK") !== -1) ||
					(document.documentElement && document.documentElement.innerHTML.indexOf("TP-LINK") !== -1);

				var keys = Object.keys(dict).sort(function (a, b) {
					return b.length - a.length;
				});

				var hasChinese = /[\u4e00-\u9fa5]/;
				var pendingQueue = new Set();
				var inFlight = new Set();
				var failedPhrases = new Set();
				var timer = null;

				function saveCache() {
					try {
						localStorage.setItem(cacheKey, JSON.stringify(autoCache));
					} catch (e) {}
				}

				function translateViaBackground(text, callback) {
					try {
						chrome.runtime.sendMessage(
							{ type: "ROUTERLANG_TRANSLATE", text: text, targetLang: targetLang },
							function (resp) {
								if (chrome.runtime.lastError || !resp || !resp.ok) {
									callback(null);
									return;
								}
								callback(resp.data);
							}
						);
					} catch (e) {
						callback(null);
					}
				}

				function queueAutoTranslate(text) {
					var clean = text.replace(/\s+/g, " ").trim();
					if (
						!clean ||
						!hasChinese.test(clean) ||
						autoCache[clean] ||
						inFlight.has(clean) ||
						failedPhrases.has(clean)
					) {
						return;
					}
					pendingQueue.add(clean);
					if (!timer) {
						timer = setTimeout(flushAutoTranslate, 450);
					}
				}

				function flushAutoTranslate() {
					timer = null;
					var batch = Array.from(pendingQueue).slice(0, 15);
					batch.forEach(function (item) {
						pendingQueue.delete(item);
						inFlight.add(item);
					});
					if (batch.length === 0) return;

					var separator = "\n@@\n";
					translateViaBackground(batch.join(separator), function (data) {
						batch.forEach(function (item) {
							inFlight.delete(item);
						});

						if (data && data[0]) {
							var fullTr = data[0].map(function (p) { return p[0]; }).join("");
							var parts = fullTr.split(/\s*@@\s*/);
							if (parts.length === batch.length) {
								for (var i = 0; i < batch.length; i++) {
									var tr = parts[i].trim();
									if (tr && tr !== batch[i]) {
										autoCache[batch[i]] = tr;
									} else {
										failedPhrases.add(batch[i]);
									}
								}
								saveCache();
								if (document.body) translateNode(document.body);
							} else {
								batch.forEach(function (phrase, idx) {
									setTimeout(function () {
										translateViaBackground(phrase, function (d) {
											if (d && d[0]) {
												var sTr = d[0].map(function (p) { return p[0]; }).join("").trim();
												if (sTr && sTr !== phrase) {
													autoCache[phrase] = sTr;
													saveCache();
													if (document.body) translateNode(document.body);
													return;
												}
											}
											failedPhrases.add(phrase);
										});
									}, idx * 140);
								});
							}
						} else {
							batch.forEach(function (item) {
								failedPhrases.add(item);
							});
						}

						if (pendingQueue.size > 0 && !timer) {
							timer = setTimeout(flushAutoTranslate, 600);
						}
					});
				}

				function translateString(str) {
					if (!str || !hasChinese.test(str)) return str;
					var res = str.replace(/\s+/g, " ");
					var trimmed = res.trim();
					if (dict[trimmed]) return res.replace(trimmed, dict[trimmed]);
					if (autoCache[trimmed]) return res.replace(trimmed, autoCache[trimmed]);

					for (var i = 0; i < keys.length; i++) {
						var k = keys[i];
						if (res.indexOf(k) !== -1) {
							res = res.split(k).join(dict[k]);
							if (!hasChinese.test(res)) return res;
						}
					}

					var afterTrim = res.trim();
					if (dict[afterTrim]) return res.replace(afterTrim, dict[afterTrim]);
					if (autoCache[afterTrim]) return res.replace(afterTrim, autoCache[afterTrim]);

					if (hasChinese.test(res)) {
						queueAutoTranslate(afterTrim);
					}
					return res;
				}

				function translateNode(root) {
					if (!root) return;

					if (root.nodeType === 3) {
						if (hasChinese.test(root.nodeValue)) {
							var trText = translateString(root.nodeValue);
							if (trText !== root.nodeValue) root.nodeValue = trText;
						}
						return;
					}

					var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
					var node;
					while ((node = walker.nextNode())) {
						var parentTag = node.parentNode && node.parentNode.nodeName;
						if (parentTag === "SCRIPT" || parentTag === "STYLE") continue;
						var orig = node.nodeValue;
						if (hasChinese.test(orig)) {
							var translated = translateString(orig);
							if (translated !== orig) {
								node.nodeValue = translated;
							}
						}
					}

					if (root.querySelectorAll) {
						var attrs = root.querySelectorAll("[placeholder], [title], input[type='button'], input[type='submit']");
						for (var j = 0; j < attrs.length; j++) {
							var el = attrs[j];
							if (el.placeholder && hasChinese.test(el.placeholder)) {
								el.placeholder = translateString(el.placeholder);
							}
							if (el.title && hasChinese.test(el.title)) {
								el.title = translateString(el.title);
							}
							if (el.tagName === "INPUT" && el.value && hasChinese.test(el.value)) {
								el.value = translateString(el.value);
							}
						}
					}
				}

				if (document.body) {
					translateNode(document.body);
				}

				var observer = new MutationObserver(function (mutations) {
					for (var i = 0; i < mutations.length; i++) {
						var m = mutations[i];
						if (m.type === "childList") {
							for (var j = 0; j < m.addedNodes.length; j++) {
								translateNode(m.addedNodes[j]);
							}
						} else if (m.type === "characterData") {
							translateNode(m.target);
						}
					}
				});

				if (document.body) {
					observer.observe(document.body, {
						childList: true,
						subtree: true,
						characterData: true
					});
				}

				function burstTranslate() {
					if (!document.body) return;
					translateNode(document.body);
					var n = 0;
					function step() {
						translateNode(document.body);
						n++;
						if (n < 6) requestAnimationFrame(step);
					}
					requestAnimationFrame(step);
				}

				document.addEventListener("pointerdown", burstTranslate, true);
				document.addEventListener("click", burstTranslate, true);

				setInterval(function () {
					if (document.body) translateNode(document.body);
				}, 1200);

				if (!isTpLink) {
					document.title = "RouterLang — Xiaomi Router";
				} else {
					document.title = "RouterLang — TP-LINK Router";
				}
			})
			.catch(function (err) {
				console.error("RouterLang error:", err);
			});
	});
})();
