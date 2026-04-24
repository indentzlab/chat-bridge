(async function chatBridgeWidget() {
  function createDefaultSettings() {
    return {
      appName: "Chat bridge",
      launcher: { enabled: true, position: "right", label: "Chat bridge" },
      calling: { enabled: true, endpoint: "https://app.68.183.248.241.nip.io/calling" },
      connectors: {
        messenger: { enabled: true, url: "" },
        whatsapp: { enabled: true, url: "" },
        instagram: { enabled: true, url: "" },
        tiktok: { enabled: false, url: "" },
        telegram: { enabled: true, url: "" },
        chatBridgeChat: { enabled: true, url: "" },
      },
    };
  }

  function safeUrl(url, fallback) {
    if (!url) return fallback || "#";
    try {
      return new URL(url, window.location.origin).toString();
    } catch (_e) {
      return fallback || "#";
    }
  }

  async function loadSettings() {
    try {
      var response = await fetch("/apps/chat-bridge", {
        method: "GET",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) return createDefaultSettings();
      var data = await response.json();
      return Object.assign(createDefaultSettings(), data || {});
    } catch (_e) {
      return createDefaultSettings();
    }
  }

  var settings = await loadSettings();
  if (!settings.launcher || settings.launcher.enabled === false) return;

  var launcher = document.createElement("button");
  launcher.type = "button";
  launcher.textContent = settings.launcher.label || "Chat bridge";
  launcher.setAttribute("aria-label", "Open social channels");
  launcher.style.position = "fixed";
  launcher.style.bottom = "20px";
  launcher.style.zIndex = "9999";
  launcher.style.padding = "12px 16px";
  launcher.style.border = "none";
  launcher.style.borderRadius = "999px";
  launcher.style.background = "#111827";
  launcher.style.color = "#ffffff";
  launcher.style.cursor = "pointer";
  if (settings.launcher.position === "left") {
    launcher.style.left = "20px";
  } else {
    launcher.style.right = "20px";
  }

  var panel = document.createElement("div");
  panel.style.position = "fixed";
  panel.style.bottom = "72px";
  panel.style.zIndex = "9999";
  panel.style.width = "280px";
  panel.style.padding = "14px";
  panel.style.borderRadius = "12px";
  panel.style.background = "#ffffff";
  panel.style.boxShadow = "0 14px 40px rgba(0,0,0,0.2)";
  panel.style.display = "none";
  panel.style.fontFamily = "Arial, sans-serif";
  if (settings.launcher.position === "left") {
    panel.style.left = "20px";
  } else {
    panel.style.right = "20px";
  }

  var modalOverlay = document.createElement("div");
  modalOverlay.style.position = "fixed";
  modalOverlay.style.inset = "0";
  modalOverlay.style.background = "rgba(17, 24, 39, 0.7)";
  modalOverlay.style.zIndex = "10000";
  modalOverlay.style.display = "none";
  modalOverlay.style.alignItems = "center";
  modalOverlay.style.justifyContent = "center";
  modalOverlay.style.padding = "24px";

  var modalCard = document.createElement("div");
  modalCard.style.width = "min(1100px, 100%)";
  modalCard.style.height = "min(760px, calc(100vh - 48px))";
  modalCard.style.borderRadius = "14px";
  modalCard.style.overflow = "hidden";
  modalCard.style.background = "#0b1020";
  modalCard.style.boxShadow = "0 20px 50px rgba(0,0,0,0.45)";
  modalCard.style.display = "flex";
  modalCard.style.flexDirection = "column";

  var modalHeader = document.createElement("div");
  modalHeader.style.display = "flex";
  modalHeader.style.alignItems = "center";
  modalHeader.style.justifyContent = "space-between";
  modalHeader.style.padding = "10px 14px";
  modalHeader.style.background = "#111827";
  modalHeader.style.color = "#ffffff";
  modalHeader.style.fontFamily = "Arial, sans-serif";
  modalHeader.style.fontSize = "14px";
  modalHeader.style.fontWeight = "600";
  modalHeader.textContent = "Chat bridge Calling";

  var closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "Close";
  closeBtn.style.border = "none";
  closeBtn.style.background = "#374151";
  closeBtn.style.color = "#ffffff";
  closeBtn.style.padding = "6px 10px";
  closeBtn.style.borderRadius = "8px";
  closeBtn.style.cursor = "pointer";

  var frame = document.createElement("iframe");
  frame.title = "Chat bridge calling";
  frame.style.width = "100%";
  frame.style.height = "100%";
  frame.style.border = "none";
  frame.setAttribute("allow", "camera; microphone; autoplay; fullscreen");
  frame.style.background = "#0b1020";

  var frameOverlay = document.createElement("div");
  frameOverlay.style.position = "absolute";
  frameOverlay.style.inset = "0";
  frameOverlay.style.display = "none";
  frameOverlay.style.alignItems = "center";
  frameOverlay.style.justifyContent = "center";
  frameOverlay.style.background = "rgba(11, 16, 32, 0.94)";
  frameOverlay.style.color = "#ffffff";
  frameOverlay.style.fontFamily = "Arial, sans-serif";
  frameOverlay.style.textAlign = "center";
  frameOverlay.style.padding = "20px";

  var frameOverlayCard = document.createElement("div");
  frameOverlayCard.style.maxWidth = "520px";
  frameOverlayCard.style.width = "100%";
  frameOverlayCard.style.background = "#111827";
  frameOverlayCard.style.border = "1px solid #374151";
  frameOverlayCard.style.borderRadius = "12px";
  frameOverlayCard.style.padding = "18px";

  var frameOverlayTitle = document.createElement("div");
  frameOverlayTitle.style.fontSize = "16px";
  frameOverlayTitle.style.fontWeight = "700";
  frameOverlayTitle.style.marginBottom = "8px";
  frameOverlayTitle.textContent = "Opening Chat bridge Calling...";

  var frameOverlayText = document.createElement("div");
  frameOverlayText.style.fontSize = "14px";
  frameOverlayText.style.color = "#d1d5db";
  frameOverlayText.style.marginBottom = "14px";
  frameOverlayText.textContent =
    "Please allow camera and microphone permissions when prompted.";

  var frameOverlayBtn = document.createElement("a");
  frameOverlayBtn.target = "_blank";
  frameOverlayBtn.rel = "noopener noreferrer";
  frameOverlayBtn.textContent = "Open in new tab";
  frameOverlayBtn.style.display = "none";
  frameOverlayBtn.style.padding = "10px 12px";
  frameOverlayBtn.style.borderRadius = "8px";
  frameOverlayBtn.style.textDecoration = "none";
  frameOverlayBtn.style.background = "#4f46e5";
  frameOverlayBtn.style.color = "#ffffff";
  frameOverlayBtn.style.fontSize = "14px";
  frameOverlayBtn.style.fontWeight = "600";

  var frameWrap = document.createElement("div");
  frameWrap.style.position = "relative";
  frameWrap.style.width = "100%";
  frameWrap.style.height = "100%";

  function closeCallingModal() {
    modalOverlay.style.display = "none";
    frameOverlay.style.display = "none";
    frame.src = "about:blank";
  }

  var loadTimer = null;

  function showLoadingOverlay(url) {
    if (loadTimer) {
      clearTimeout(loadTimer);
      loadTimer = null;
    }
    frameOverlayTitle.textContent = "Opening Chat bridge Calling...";
    frameOverlayText.textContent =
      "Please allow camera and microphone permissions when prompted.";
    frameOverlayBtn.style.display = "none";
    frameOverlayBtn.href = safeUrl(url, "https://app.68.183.248.241.nip.io/calling");
    frameOverlay.style.display = "flex";
  }

  function showErrorOverlay(url) {
    frameOverlayTitle.textContent = "Unable to load calling inside this panel";
    frameOverlayText.textContent =
      "Your browser or shop security policy may block embedded calling. You can continue in a new tab.";
    frameOverlayBtn.href = safeUrl(url, "https://app.68.183.248.241.nip.io/calling");
    frameOverlayBtn.style.display = "inline-block";
    frameOverlay.style.display = "flex";
  }

  function openCallingModal(url) {
    var targetUrl = safeUrl(url, "https://app.68.183.248.241.nip.io/calling");
    showLoadingOverlay(targetUrl);
    frame.src = targetUrl;
    modalOverlay.style.display = "flex";
    panel.style.display = "none";
    loadTimer = setTimeout(function () {
      showErrorOverlay(targetUrl);
    }, 8000);
  }

  modalHeader.appendChild(closeBtn);
  modalCard.appendChild(modalHeader);
  frameOverlayCard.appendChild(frameOverlayTitle);
  frameOverlayCard.appendChild(frameOverlayText);
  frameOverlayCard.appendChild(frameOverlayBtn);
  frameOverlay.appendChild(frameOverlayCard);
  frameWrap.appendChild(frame);
  frameWrap.appendChild(frameOverlay);
  modalCard.appendChild(frameWrap);
  modalOverlay.appendChild(modalCard);

  function button(label, url) {
    var a = document.createElement("a");
    a.href = url || "#";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = label;
    a.style.display = "block";
    a.style.marginBottom = "8px";
    a.style.padding = "10px 12px";
    a.style.borderRadius = "8px";
    a.style.textDecoration = "none";
    a.style.background = "#f3f4f6";
    a.style.color = "#111827";
    return a;
  }

  function actionButton(label, onClick) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.style.display = "block";
    btn.style.width = "100%";
    btn.style.marginBottom = "8px";
    btn.style.padding = "10px 12px";
    btn.style.borderRadius = "8px";
    btn.style.border = "none";
    btn.style.textAlign = "left";
    btn.style.background = "#e0e7ff";
    btn.style.color = "#111827";
    btn.style.cursor = "pointer";
    btn.addEventListener("click", onClick);
    return btn;
  }

  function appendConnector(key, title) {
    var cfg = settings.connectors && settings.connectors[key];
    if (!cfg || cfg.enabled !== true) return;
    panel.appendChild(button(title, safeUrl(cfg.url, "#")));
  }

  appendConnector("messenger", "Messenger");
  appendConnector("whatsapp", "WhatsApp");
  appendConnector("instagram", "Instagram");
  appendConnector("tiktok", "TikTok");
  appendConnector("telegram", "Telegram");
  appendConnector("chatBridgeChat", "Chat bridge Chat");

  if (settings.calling && settings.calling.enabled) {
    panel.appendChild(actionButton("Audio/Video Call", function () {
      openCallingModal(settings.calling.endpoint);
    }));
  }

  launcher.addEventListener("click", function () {
    panel.style.display = panel.style.display === "none" ? "block" : "none";
  });
  closeBtn.addEventListener("click", closeCallingModal);
  frame.addEventListener("load", function () {
    if (loadTimer) {
      clearTimeout(loadTimer);
      loadTimer = null;
    }
    frameOverlay.style.display = "none";
  });
  modalOverlay.addEventListener("click", function (event) {
    if (event.target === modalOverlay) {
      closeCallingModal();
    }
  });

  document.body.appendChild(launcher);
  document.body.appendChild(panel);
  document.body.appendChild(modalOverlay);
})();
