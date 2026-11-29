document.addEventListener("DOMContentLoaded", function () {
	var enableToggle = document.getElementById("enableToggle");
	var langSelect = document.getElementById("langSelect");
	var statusHint = document.getElementById("statusHint");

	chrome.storage.local.get({ rl_enabled: true, rl_lang: "ru" }, function (prefs) {
		enableToggle.checked = prefs.rl_enabled;
		langSelect.value = prefs.rl_lang;
	});

	function saveAndReload() {
		chrome.storage.local.set(
			{
				rl_enabled: enableToggle.checked,
				rl_lang: langSelect.value
			},
			function () {
				statusHint.textContent = "Сохранено! Обновляем вкладку...";
				statusHint.style.color = "#34d399";
				chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
					if (tabs && tabs[0] && tabs[0].id) {
						chrome.tabs.reload(tabs[0].id);
					}
				});
			}
		);
	}

	enableToggle.addEventListener("change", saveAndReload);
	langSelect.addEventListener("change", saveAndReload);

	var copyBtns = document.querySelectorAll(".copy-btn");
	copyBtns.forEach(function (btn) {
		btn.addEventListener("click", function () {
			var targetId = btn.getAttribute("data-target");
			var text = document.getElementById(targetId).textContent.trim();
			navigator.clipboard.writeText(text).then(function () {
				var old = btn.textContent;
				btn.textContent = "OK!";
				btn.style.background = "#10b981";
				setTimeout(function () {
					btn.textContent = old;
					btn.style.background = "#2563eb";
				}, 1500);
			});
		});
	});
});
