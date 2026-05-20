(function () {
  if (window.__CHAT_WIDGET_LOADED__) return;
  window.__CHAT_WIDGET_LOADED__ = true;

  const script = document.currentScript;

  // =============================
  // CONFIG
  // =============================
  const APP_ID = script.getAttribute("data-app-id");
  const API_KEY = script.getAttribute("data-key");
  const POSITION = script.getAttribute("data-position") || "right";
  const THEME = script.getAttribute("data-theme") || "light";

  const BASE_URL = "https://b2b.vchat.ai.in";

  if (!APP_ID) {
    console.error("Chat Widget: data-app-id is required");
    return;
  }

  if (!API_KEY) {
    console.error("Chat Widget: data-key is required");
    return;
  }

  // =============================
  // STYLES
  // =============================
  const style = document.createElement("style");
  style.innerHTML = `
    .chat-widget-button {
      position: fixed;
      bottom: 20px;
      ${POSITION}: 20px;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: ${THEME === "dark" ? "#111" : ""};
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      z-index: 999999;
      transition: transform 0.2s ease;
    }

    .chat-widget-button:hover {
      transform: scale(1.1);
    }

    .chat-widget-iframe {
      position: fixed;
      bottom: 90px;
      ${POSITION}: 20px;
      width: 350px;
      height: 500px;
      border: none;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      z-index: 999999;
      display: none;
      background: #fff;
    }

    @media (max-width: 480px) {
      .chat-widget-iframe {
        width: 90%;
        height: 70%;
        ${POSITION}: 5%;
        bottom: 80px;
      }
    }
  `;
  document.head.appendChild(style);

  // =============================
  // BUTTON
  // =============================
  const button = document.createElement("div");
  button.className = "chat-widget-button";
  button.innerHTML = `<img src="https://chat.vchat.ai.in/img/v-logo.png" />`;

  // =============================
  // IFRAME
  // =============================
  const iframe = document.createElement("iframe");
  iframe.className = "chat-widget-iframe";
  iframe.src = `${BASE_URL}?appId=${encodeURIComponent(APP_ID)}&key=${encodeURIComponent(API_KEY)}&theme=${THEME}`;

  // =============================
  // TOGGLE LOGIC
  // =============================
  let isOpen = false;

  function openChat() {
    iframe.style.display = "block";
    isOpen = true;
  }

  function closeChat() {
    iframe.style.display = "none";
    isOpen = false;
  }

  function toggleChat() {
    isOpen ? closeChat() : openChat();
  }

  button.addEventListener("click", toggleChat);

  // =============================
  // POST MESSAGE (from iframe)
  // =============================
  window.addEventListener("message", function (event) {
    if (!event.data || typeof event.data !== "object") return;

    if (event.data.type === "CLOSE_CHAT") {
      closeChat();
    }

    if (event.data.type === "OPEN_CHAT") {
      openChat();
    }
  });

  // =============================
  // INIT
  // =============================
  function init() {
    document.body.appendChild(button);
    document.body.appendChild(iframe);
  }

  if (
    document.readyState === "complete" ||
    document.readyState === "interactive"
  ) {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();