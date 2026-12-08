
/* MIZAN NOVA - Application Bootstrap */

const APP_NAME = "MIZAN NOVA";
const APP_VERSION = "1.0.0";

function showStartupMessage(message, isError = false) {
  const main = document.getElementById("main-content");

  if (!main) return;

  main.innerHTML = `
    <section class="loading-screen">
      <div class="loading-mark">${isError ? "⚠" : "⚖"}</div>
      <h2>${message}</h2>
      <p>${APP_NAME} — REX</p>
    </section>
  `;
}

async function registerOfflineSupport() {
  if (!("serviceWorker" in navigator)) return;

  try {
    await navigator.serviceWorker.register("./service-worker.js");
  } catch (error) {
    console.error("Service Worker registration failed:", error);
  }
}

async function startApplication() {
  try {
    showStartupMessage("جاري تشغيل التطبيق");

    await registerOfflineSupport();

    document.documentElement.dataset.app = "ready";
    document.documentElement.dataset.version = APP_VERSION;

    console.info(`${APP_NAME} started successfully.`);
  } catch (error) {
    console.error("Application startup failed:", error);
    showStartupMessage("تعذر تشغيل التطبيق. يرجى إعادة تحميل الصفحة.", true);
  }
}

startApplication();
