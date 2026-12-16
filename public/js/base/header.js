import * as i18n from "../utils/i18n.js";
import * as navigationHistory from "../utils/navigationHistory.js";
import * as iconUtils from "../utils/icons.js";
import { showConfirm } from "../utils/modal.js";
await i18n.loadLanguage();

const header = document.getElementById("header");
const MAX_RESULTS_PER_GROUP = 5;
let searchTimer;
let searchRequestId = 0;
const isElectron = Boolean(window.projectBuilder);

header.innerHTML = `
    <div class="header-start">
        <button id="navigation-toggle" class="header-menu-toggle" type="button"
            aria-label="Navigation öffnen" aria-expanded="false" aria-controls="navbar">
            <span aria-hidden="true">☰</span>
        </button>
        <nav class="header-primary-nav" aria-label="Hauptnavigation">
            <button type="button" data-header-path="/customers" data-header-view="customers">${i18n.t("navbar.customers")}</button>
            <button type="button" data-header-path="/projects" data-header-view="projects">${i18n.t("navbar.projects")}</button>
            <button type="button" data-header-path="/articles" data-header-view="articles">${i18n.t("navbar.article")}</button>
            <button type="button" data-header-path="/gridvis-items" data-header-view="gridvis-items">${i18n.t("navbar.gridVisItems")}</button>
            <button type="button" data-header-path="/faq-technik" data-header-view="faq-technik">${i18n.t("navbar.faqTechnik")}</button>
        </nav>
    </div>
    <div class="header-spacer"></div>
    <div class="header-brand" aria-label="Janitza Project Builder">
        <img class="header-brand-janitza" src="/icons/janitza-logo.svg" alt="Janitza">
        <span class="header-brand-name">${i18n.t("header.projectname")}</span>
        <span class="header-brand-project-icon" aria-hidden="true">${iconUtils.icons.projects}</span>
    </div>
    ${isElectron ? `<nav class="header-history" aria-label="${i18n.t("header.history")}">
        <button id="history-back" type="button" aria-label="${i18n.t("header.back")}" title="${i18n.t("header.back")}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
        </button>
        <button id="history-forward" type="button" aria-label="${i18n.t("header.forward")}" title="${i18n.t("header.forward")}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </button>
    </nav>` : "<div></div>"}
    <div id="salesforce-header-status" class="salesforce-header-status" data-state="checking" role="status">
        <span class="salesforce-header-dot" aria-hidden="true"></span>
        <span id="salesforce-header-label">${i18n.t("salesforce.headerChecking")}</span>
        <button id="salesforce-header-connect" type="button" hidden>
            ${i18n.t("salesforce.headerConnect")}
        </button>
    </div>
    <div class="language-selector">
        <span>${i18n.t("header.language")}</span>
        <div class="language-dropdown">
            <button id="language-select" class="language-dropdown-trigger" type="button"
                aria-label="${i18n.t("header.language")}" aria-haspopup="listbox" aria-expanded="false">
                <img alt="" aria-hidden="true">
                <span class="language-current-label"></span>
                <span class="language-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="language-dropdown-menu" role="listbox" hidden>
                <button type="button" role="option" data-language="de">
                    <img src="/icons/flags/de.svg" alt=""><span>Deutsch</span>
                </button>
                <button type="button" role="option" data-language="en">
                    <img src="/icons/flags/gb.svg" alt=""><span>English</span>
                </button>
                <button type="button" role="option" data-language="es">
                    <img src="/icons/flags/es.svg" alt=""><span>Español</span>
                </button>
            </div>
        </div>
    </div>
`;

const navigationToggle = document.getElementById("navigation-toggle");
const headerPrimaryItems = [...document.querySelectorAll("[data-header-view]")];
const salesforceHeaderStatus = document.getElementById("salesforce-header-status");
const salesforceHeaderLabel = document.getElementById("salesforce-header-label");
const salesforceHeaderConnect = document.getElementById("salesforce-header-connect");
const localAuthGate = document.getElementById("local-auth-gate");
const localAuthGateTitle = localAuthGate?.querySelector("[data-auth-title]");
const localAuthGateMessage = localAuthGate?.querySelector("[data-auth-message]");
const localAuthLogin = document.getElementById("local-auth-login");
let localSessionAuthenticated = false;

function setNavigationOpen(open) {
    const navbarElement = document.getElementById("navbar");
    document.body.classList.toggle("gridvis-nav-open", open);
    navbarElement?.classList.toggle("is-open", open);
    navigationToggle?.setAttribute("aria-expanded", String(open));
}

function updateHeaderNavigation(path = window.location.pathname) {
    const activeView = path === "/" || path.startsWith("/customer")
        ? "customers"
        : path.startsWith("/project")
            ? "projects"
            : path.startsWith("/article")
                ? "articles"
                : path.startsWith("/gridvis-items")
                    ? "gridvis-items"
                    : path.startsWith("/faq-technik")
                        ? "faq-technik"
                : "";
    headerPrimaryItems.forEach(item => {
        item.classList.toggle("active", item.dataset.headerView === activeView);
    });
}

if (localAuthGateTitle) localAuthGateTitle.textContent = i18n.t("auth.requiredTitle");
if (localAuthGateMessage) localAuthGateMessage.textContent = i18n.t("auth.requiredMessage");
if (localAuthLogin) localAuthLogin.textContent = i18n.t("auth.login");

function setLocalAuthGateVisible(visible) {
    if (!localAuthGate) return;
    localAuthGate.hidden = !visible;
}

function getSalesforcePlugMarkup(connected) {
    return `<span class="salesforce-header-plug" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
            <path d="M9 7V3M15 7V3M6 8h12v2a6 6 0 0 1-12 0V8Z"></path>
            <path d="M12 16v5"></path>
            ${connected ? "<path d=\"M12 21h6\"></path>" : "<path d=\"m5 5 14 14\"></path>"}
        </svg>
    </span>`;
}

function renderSalesforceHeaderStatus(state) {
    if (!salesforceHeaderStatus || !salesforceHeaderLabel || !salesforceHeaderConnect) return;

    const checking = state === "checking";
    const connected = state === "connected";
    const notChecked = state === "not-checked";
    const offline = state === "offline";
    const showHeaderAction =
        localSessionAuthenticated
        && state === "connected";
    const actionLabel = localSessionAuthenticated
        ? i18n.t("salesforce.headerLogout")
        : i18n.t("salesforce.headerConnect");
    salesforceHeaderStatus.dataset.state = state;
    salesforceHeaderLabel.textContent = checking
        ? i18n.t("salesforce.headerChecking")
        : notChecked
            ? i18n.t("salesforce.headerNotChecked")
            : offline
                ? `${i18n.t("salesforce.headerLabel")}: ${i18n.t("salesforce.headerOffline")}`
                : `${i18n.t("salesforce.headerLabel")}: ${connected
                    ? i18n.t("salesforce.headerConnected")
                    : i18n.t("salesforce.headerDisconnected")}`;
    salesforceHeaderConnect.hidden = !showHeaderAction;
    salesforceHeaderConnect.disabled = checking;
    salesforceHeaderConnect.dataset.state = state;
    salesforceHeaderConnect.dataset.localAuthenticated = String(localSessionAuthenticated);
    salesforceHeaderConnect.setAttribute("aria-label", actionLabel);
    salesforceHeaderConnect.title = actionLabel;
    salesforceHeaderConnect.innerHTML = `${getSalesforcePlugMarkup(connected)}<span>${actionLabel}</span>`;
}

async function isSalesforceStartupCheckEnabled() {
    try {
        const response = await fetch("/api/settings", { cache: "no-store" });
        if (!response.ok) return true;
        const settings = await response.json();
        return settings["app.checkSalesforceOnStartup"] !== "false";
    } catch {
        return true;
    }
}

async function getLocalSessionStatus() {
    try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });
        if (!response.ok) return null;
        return (await response.json()).authenticated === true;
    } catch {
        return null;
    }
}

async function refreshSalesforceHeaderStatus({ force = false } = {}) {
    const sessionStatus = await getLocalSessionStatus();
    if (sessionStatus === false) {
        localSessionAuthenticated = false;
        setLocalAuthGateVisible(true);
        renderSalesforceHeaderStatus("disconnected");
        return;
    }
    if (sessionStatus === null) return;

    localSessionAuthenticated = true;
    setLocalAuthGateVisible(false);
    if (!force && !(await isSalesforceStartupCheckEnabled())) {
        renderSalesforceHeaderStatus("not-checked");
        return;
    }
    renderSalesforceHeaderStatus("checking");
    try {
        const response = await fetch("/api/salesforce/status", { cache: "no-store" });
        if (response.status === 401) {
            localSessionAuthenticated = false;
            setLocalAuthGateVisible(true);
            renderSalesforceHeaderStatus("disconnected");
            return;
        }
        if (!response.ok) throw new Error("Salesforce status unavailable");
        const result = await response.json();
        renderSalesforceHeaderStatus(result.connected ? "connected" : "disconnected");
    } catch {
        renderSalesforceHeaderStatus("offline");
    }
}

navigationToggle?.addEventListener("click", () => {
    setNavigationOpen(!document.body.classList.contains("gridvis-nav-open"));
});

window.addEventListener("projectbuilder:close-navigation", () => setNavigationOpen(false));

headerPrimaryItems.forEach(item => {
    item.addEventListener("click", () => navigate(item.dataset.headerPath));
});

async function handleSalesforceAuthAction() {
    if (!salesforceHeaderConnect) return;
    const wasConnected = localSessionAuthenticated;
    const currentState = salesforceHeaderStatus?.dataset.state;
    if (wasConnected && currentState !== "connected") return;
    if (wasConnected) {
        const confirmed = await showConfirm(i18n.t("salesforce.headerLogoutConfirm"), {
            title: i18n.t("salesforce.headerLogoutTitle"),
            confirmText: i18n.t("salesforce.headerLogout")
        });
        if (!confirmed) return;
    }

    renderSalesforceHeaderStatus("checking");
    let responseStatus = 0;
    try {
        const response = await fetch(
            wasConnected ? "/api/salesforce/logout" : "/api/salesforce/login",
            { method: "POST" }
        );
        responseStatus = response.status;
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || i18n.t("salesforce.error"));
        window.location.reload();
    } catch (error) {
        if (wasConnected && responseStatus === 401) {
            localSessionAuthenticated = false;
            setLocalAuthGateVisible(true);
            renderSalesforceHeaderStatus("disconnected");
            return;
        }
        if (wasConnected && (responseStatus === 0 || responseStatus === 503)) {
            renderSalesforceHeaderStatus("offline");
            return;
        }
        renderSalesforceHeaderStatus(wasConnected ? "connected" : "disconnected");
        if (!wasConnected) setLocalAuthGateVisible(true);
        salesforceHeaderStatus?.setAttribute("title", error.message || i18n.t("salesforce.error"));
    }
}

salesforceHeaderConnect?.addEventListener("click", handleSalesforceAuthAction);
localAuthLogin?.addEventListener("click", handleSalesforceAuthAction);

refreshSalesforceHeaderStatus();
window.addEventListener("focus", refreshSalesforceHeaderStatus);

document.addEventListener("click", event => {
    if (event.target.closest(".navbar-item[data-view]")) setNavigationOpen(false);
    if (
        document.body.classList.contains("gridvis-nav-open") &&
        !event.target.closest("#navbar") &&
        !event.target.closest("#navigation-toggle")
    ) {
        setNavigationOpen(false);
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") setNavigationOpen(false);
});

updateHeaderNavigation();
window.addEventListener("popstate", () => updateHeaderNavigation());

const languageSelect = document.getElementById("language-select");
const historyBackButton = document.getElementById("history-back");
const historyForwardButton = document.getElementById("history-forward");

function updateHistoryButtons(state = navigationHistory.getState()) {
    if (!historyBackButton || !historyForwardButton) return;
    historyBackButton.disabled = !state.canGoBack;
    historyForwardButton.disabled = !state.canGoForward;
}

historyBackButton?.addEventListener("click", () => history.back());
historyForwardButton?.addEventListener("click", () => history.forward());
window.addEventListener("projectbuilder:navigation-state", event => {
    updateHistoryButtons(event.detail);
});
updateHistoryButtons();
if (!document.getElementById("global-search-input")) {
    await new Promise(resolve => document.addEventListener(
        "projectbuilder:navbar-ready",
        resolve,
        { once: true }
    ));
}
const searchInput = document.getElementById("global-search-input");
const resultsElement = document.getElementById("global-search-results");
const searchContainer = searchInput.closest(".global-search");

const languageMenu = document.querySelector(".language-dropdown-menu");
const languageLabels = {
    de: "Deutsch",
    en: "English",
    es: "Español"
};
const languageFlags = { de: "de", en: "gb", es: "es" };
const selectedLanguage = i18n.getCurrentLanguage();

window.projectBuilder?.setLanguage?.(selectedLanguage).catch(() => {});

languageSelect.querySelector("img").src = `/icons/flags/${languageFlags[selectedLanguage]}.svg`;
languageSelect.querySelector(".language-current-label").textContent = languageLabels[selectedLanguage];
languageMenu.querySelector(`[data-language="${selectedLanguage}"]`).setAttribute("aria-selected", "true");

languageSelect.addEventListener("click", () => {
    const willOpen = languageMenu.hidden;
    languageMenu.hidden = !willOpen;
    languageSelect.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) languageMenu.querySelector("button")?.focus();
});

languageMenu.querySelectorAll("button").forEach(option => {
    option.addEventListener("click", () => {
        if (i18n.setLanguage(option.dataset.language)) window.location.reload();
    });
});

document.addEventListener("click", event => {
    if (!event.target.closest(".language-dropdown")) closeLanguageMenu();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !languageMenu.hidden) {
        closeLanguageMenu();
        languageSelect.focus();
    }
});

function closeLanguageMenu() {
    languageMenu.hidden = true;
    languageSelect.setAttribute("aria-expanded", "false");
}

searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    const query = searchInput.value.trim();
    if (query.length < 2) {
        closeResults();
        return;
    }
    resultsElement.hidden = false;
    resultsElement.innerHTML = `<div class="global-search-status">${i18n.t("search.loading")}</div>`;
    searchTimer = setTimeout(() => performSearch(query), 180);
});

searchInput.addEventListener("keydown", event => {
    const options = [...resultsElement.querySelectorAll("button")];
    const currentIndex = options.indexOf(document.activeElement);
    if (event.key === "ArrowDown" && options.length) {
        event.preventDefault();
        options[Math.min(currentIndex + 1, options.length - 1)].focus();
    } else if (event.key === "Escape") {
        closeResults();
        searchInput.blur();
    }
});

resultsElement.addEventListener("keydown", event => {
    const options = [...resultsElement.querySelectorAll("button")];
    const index = options.indexOf(document.activeElement);
    if (event.key === "ArrowDown") {
        event.preventDefault();
        (options[index + 1] || options[0])?.focus();
    } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (index <= 0) searchInput.focus();
        else options[index - 1].focus();
    } else if (event.key === "Escape") {
        closeResults();
        searchInput.focus();
    }
});

document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.focus();
        searchInput.select();
    }
});

document.addEventListener("click", event => {
    if (!searchContainer.contains(event.target)) closeResults();
});

async function performSearch(query) {
    const requestId = ++searchRequestId;
    try {
        const projectId = getCurrentProjectId();
        const requests = [
            fetch(`/api/customers?search=${encodeURIComponent(query)}`).then(readJson),
            fetch(`/api/projects?search=${encodeURIComponent(query)}`).then(readJson),
            fetch(`/api/articles?search=${encodeURIComponent(query)}`).then(readJson),
            fetch(`/api/projectNodes/search?search=${encodeURIComponent(query)}`).then(readJson)
        ];
        const [customers, projects, articles, nodes] = await Promise.all(requests);
        if (requestId !== searchRequestId || query !== searchInput.value.trim()) return;
        renderResults(query, projectId, customers, projects, articles, nodes);
    } catch (error) {
        console.error("Global search failed:", error);
        resultsElement.innerHTML = `<div class="global-search-status">${i18n.t("search.error")}</div>`;
    }
}

async function readJson(response) {
    if (!response.ok) throw new Error(`Search request failed: ${response.status}`);
    return response.json();
}

function renderResults(query, projectId, customers, projects, articles, nodes) {
    const currentProjectNodes = nodes.filter(node => String(node.projectId) === String(projectId));
    const otherProjectNodes = nodes.filter(node => String(node.projectId) !== String(projectId));
    const groups = [
        { label: i18n.t("search.currentProject"), type: "node", items: currentProjectNodes,
            title: item => item.path, detail: item => nodeTypeLabel(item.type), projectId },
        { label: i18n.t("search.projectPositions"), type: "node", items: otherProjectNodes,
            title: item => item.path,
            detail: item => [item.projectName, nodeTypeLabel(item.type)].filter(Boolean).join(" · ") },
        { label: i18n.t("search.customers"), type: "customer", items: customers,
            title: item => item.name, detail: item => [item.customerNumber, item.city].filter(Boolean).join(" · ") },
        { label: i18n.t("search.projects"), type: "project", items: projects,
            title: item => item.name,
            detail: item => [item.customerProcessNumber, item.customerName, item.description]
                .filter(Boolean).join(" · ") },
        { label: i18n.t("search.articles"), type: "article", items: articles,
            title: item => item.articleNumber, detail: item => item.manufacturerType || item.description || "" }
    ].filter(group => group.items.length);

    if (!groups.length) {
        resultsElement.innerHTML = `<div class="global-search-status">${i18n.t("search.noResults")}</div>`;
        return;
    }

    resultsElement.innerHTML = groups.map(group => `
        <section class="global-search-group">
            <h2>${escapeHtml(group.label)}</h2>
            ${group.items.slice(0, MAX_RESULTS_PER_GROUP).map(item => `
                <button type="button" role="option" data-result-type="${group.type}"
                    data-result-id="${escapeHtml(String(item.id ?? item.articleNumber))}"
                    data-project-id="${escapeHtml(String(item.projectId ?? group.projectId ?? ""))}">
                    <span class="global-search-result-title">${highlight(group.title(item), query)}</span>
                    <span class="global-search-result-detail">${highlight(group.detail(item), query)}</span>
                </button>`).join("")}
        </section>`).join("");

    resultsElement.querySelectorAll("button").forEach(button => {
        button.addEventListener("click", () => openResult(button));
    });
}

function openResult(button) {
    const type = button.dataset.resultType;
    const id = button.dataset.resultId;
    if (type === "customer") navigate(`/customer/${id}`);
    if (type === "project") navigate(`/project/${id}`);
    if (type === "article") {
        sessionStorage.setItem("projectbuilder.pendingArticleSearch", id);
        navigate("/articles");
    }
    if (type === "node") {
        sessionStorage.setItem("projectbuilder.pendingNodeSearch", JSON.stringify({
            projectId: button.dataset.projectId,
            nodeId: id
        }));
        navigate(`/project/${button.dataset.projectId}`);
    }
    searchInput.value = "";
    closeResults();
}

function navigate(path) {
    navigationHistory.push(path);
    window.dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
}

function getCurrentProjectId() {
    const match = window.location.pathname.match(/^\/project\/(\d+)/);
    return match?.[1] ?? null;
}

function buildNodePath(node, nodes) {
    const path = [node.name];
    let parentId = node.parentId;
    const visited = new Set([String(node.id)]);
    while (parentId != null && !visited.has(String(parentId))) {
        visited.add(String(parentId));
        const parent = nodes.find(item => String(item.id) === String(parentId));
        if (!parent) break;
        path.unshift(parent.name);
        parentId = parent.parentId;
    }
    return path.join(" › ");
}

function nodeTypeLabel(type) {
    return i18n.t(`search.nodeType.${type}`);
}

function normalize(value) {
    return String(value ?? "").toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function highlight(value, query) {
    const text = String(value ?? "");
    const index = normalize(text).indexOf(normalize(query));
    if (index < 0) return escapeHtml(text);
    return `${escapeHtml(text.slice(0, index))}<mark>${escapeHtml(text.slice(index, index + query.length))}</mark>${escapeHtml(text.slice(index + query.length))}`;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
}

function closeResults() {
    resultsElement.hidden = true;
    resultsElement.innerHTML = "";
}
