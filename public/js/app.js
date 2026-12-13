import * as i18n from "./utils/i18n.js";
await i18n.loadLanguage();
import * as router from "./router.js";
import * as navigationHistory from "./utils/navigationHistory.js";
import * as notifications from "./utils/notifications.js";

// Bei Seitenstart die aktuelle URL rendern
await router.renderRoute(window.location.pathname);
notifications.start();

// Vor / Zurück im Browser ermöglichen
window.addEventListener("popstate", event => {
    navigationHistory.syncFromPopState(event.state);
    router.renderRoute(window.location.pathname);
});
