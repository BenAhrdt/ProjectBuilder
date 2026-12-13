import * as i18n from "./i18n.js";
import { showNotification } from "./modal.js";
import { executeNotificationCommand } from "./notificationActions.js";

const STARTUP_POLL_INTERVAL_MS = 250;
const STARTUP_TIMEOUT_MS = 2 * 60 * 1000;
let started = false;

function delay(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function localizedValue(value) {
    if (typeof value === "string") return value;
    if (!value || typeof value !== "object") return "";

    const language = i18n.getCurrentLanguage();
    return String(
        value[language]
        ?? value.de
        ?? value.en
        ?? value.es
        ?? Object.values(value).find(item => typeof item === "string")
        ?? ""
    );
}

async function fetchStartupStatus() {
    const response = await fetch("/api/startup-status", { cache: "no-store" });
    if (!response.ok) throw new Error(`Startstatus konnte nicht geladen werden: HTTP ${response.status}`);
    return response.json();
}

async function waitForStartupReady() {
    const deadline = Date.now() + STARTUP_TIMEOUT_MS;

    while (Date.now() < deadline) {
        try {
            const status = await fetchStartupStatus();
            if (status.ready) return status;
        } catch (error) {
            console.debug("Startstatus der Benachrichtigungen ist noch nicht verfügbar:", error.message);
        }

        await delay(STARTUP_POLL_INTERVAL_MS);
    }

    return null;
}

function isTargetForThisWindow(status) {
    if (status?.target === "standalone") return true;
    return Boolean(window.projectBuilder)
        ? status?.target === "electron"
        : status?.target === "browser";
}

async function isAuthenticated() {
    try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });
        if (!response.ok) return false;
        return (await response.json()).authenticated === true;
    } catch {
        return false;
    }
}

async function loadNotifications() {
    const response = await fetch("/api/notifications", { cache: "no-store" });
    if (!response.ok) throw new Error(`Benachrichtigungen konnten nicht geladen werden: HTTP ${response.status}`);
    const result = await response.json();
    return Array.isArray(result.notifications) ? result.notifications : [];
}

async function claimNotification(notification) {
    const response = await fetch("/api/notifications/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            id: notification.id,
            revision: notification.revision
        })
    });
    if (!response.ok) return null;
    const result = await response.json();
    return result.claimed ? result.notification : null;
}

async function suppressNotification(notification) {
    const response = await fetch("/api/notifications/suppress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            id: notification.id,
            revision: notification.revision
        })
    });
    return response.ok;
}

async function displayNotification(notification) {
    const actions = (notification.actions ?? (notification.action ? [notification.action] : []))
        .map(action => ({
            ...action,
            label: localizedValue(action.label)
        }));

    const result = await showNotification({
        title: localizedValue(notification.title),
        message: localizedValue(notification.message),
        imageUrl: notification.imageUrl,
        imageAlt: localizedValue(notification.imageAlt),
        notificationActions: actions,
        allowSuppress: notification.display?.mode === "period",
        suppressText: i18n.t("notifications.dontShowAgain")
    });

    if (result?.suppress) await suppressNotification(notification);
    if (result?.action?.type === "link") {
        try {
            const actionUrl = new URL(result.action.url, window.location.href);
            if (actionUrl.protocol === "https:") {
                window.open(actionUrl.href, "_blank", "noopener,noreferrer");
            }
        } catch {
            // Invalid action URLs are ignored; the notification is already closed.
        }
    } else if (result?.action?.type === "command") {
        await executeNotificationCommand(result.action.command);
    }
}

export async function start() {
    if (started) return;
    started = true;

    try {
        const startupStatus = await waitForStartupReady();
        if (!startupStatus || !isTargetForThisWindow(startupStatus)) return;
        if (!(await isAuthenticated())) return;

        const notifications = await loadNotifications();
        for (const notification of notifications) {
            const claimedNotification = await claimNotification(notification);
            if (!claimedNotification) continue;
            await displayNotification(claimedNotification);
        }
    } catch (error) {
        console.warn("Benachrichtigungen konnten nicht angezeigt werden:", error.message);
    }
}
