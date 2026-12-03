(() => {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true;

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(error => {
        console.warn("[PWA] Service worker registration failed:", error);
      });
    });
  }

  if (standalone) return;

  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent);

  let deferredPrompt = null;
  let installButton = null;
  let tipTimer = 0;

  function createButton() {
    const button = document.createElement("button");
    button.className = "install-app";
    button.type = "button";
    button.hidden = true;
    button.setAttribute("aria-label", "Install Leonardo Graphics as an app");
    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg><span>INSTALL APP</span>';

    button.addEventListener("click", async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice.catch(() => null);
        deferredPrompt = null;
        // Chrome allows one prompt per page load; hide until the next visit.
        button.hidden = true;
        return;
      }
      if (isSafari) showIosTip();
    });

    document.body.appendChild(button);
    return button;
  }

  function showInstallButton(label) {
    if (!installButton) installButton = createButton();
    const labelNode = installButton.querySelector("span");
    if (labelNode) labelNode.textContent = label;
    installButton.hidden = false;
  }

  function hideInstallButton() {
    if (installButton) installButton.hidden = true;
  }

  function showIosTip() {
    let tip = document.querySelector(".pwa-tip");
    if (!tip) {
      tip = document.createElement("p");
      tip.className = "pwa-tip";
      tip.setAttribute("role", "status");
      tip.textContent = "Tap the Share button, then choose “Add to Home Screen”.";
      document.body.appendChild(tip);
    }
    tip.classList.add("is-visible");
    window.clearTimeout(tipTimer);
    tipTimer = window.setTimeout(() => tip.classList.remove("is-visible"), 6500);
  }

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    showInstallButton("INSTALL APP");
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    hideInstallButton();
  });

  // Chrome's install prompt is the main path. Safari needs a manual hint.
  if (isSafari) showInstallButton("ADD TO HOME SCREEN");
})();
