import fs from "node:fs";
import path from "node:path";
import { getDataDirectory } from "../database/config.js";

const DEFAULT_NOTIFICATION_URL =
    "https://raw.githubusercontent.com/BenAhrdt/ProjectBuilder/main/notification/notification.json";
const CACHE_DURATION_MS = 5 * 60 * 1000;
const FAILURE_CACHE_DURATION_MS = 30 * 1000;
const FETCH_TIMEOUT_MS = 5000;
const MAX_NOTIFICATIONS = 50;
const MAX_ACTIONS = 5;
const MAX_TITLE_LENGTH = 300;
const MAX_MESSAGE_LENGTH = 20000;

let remoteCache = null;
let remoteFetchPromise = null;

function getNotificationUrl() {
    return process.env.PROJECTBUILDER_NOTIFICATION_URL || DEFAULT_NOTIFICATION_URL;
}

function getStatePath() {
    return path.join(getDataDirectory(), "notification-state.json");
}

function normalizeLocalizedValue(value, maxLength) {
    if (typeof value === "string") {
        const text = value.trim();
        return text ? text.slice(0, maxLength) : null;
    }

    if (!value || typeof value !== "object" || Array.isArray(value)) return null;

    const localized = {};
    for (const language of ["de", "en", "es"]) {
        if (typeof value[language] !== "string") continue;
        const text = value[language].trim();
        if (text) localized[language] = text.slice(0, maxLength);
    }

    return Object.keys(localized).length > 0 ? localized : null;
}

function normalizeDate(value) {
    if (value === undefined || value === null || value === "") return null;
    const timestamp = Date.parse(String(value));
    return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : undefined;
}

function normalizeDisplay(value, fallbackRepeat) {
    const source = value && typeof value === "object" && !Array.isArray(value)
        ? value
        : {};
    const mode = typeof value === "string"
        ? value
        : String(source.mode ?? "once").trim().toLowerCase();

    if (![
        "once",
        "period"
    ].includes(mode)) return null;

    const requestedRepeat = typeof value === "object"
        ? source.repeat
        : fallbackRepeat;
    const repeat = String(
        requestedRepeat ?? (mode === "period" ? "startup" : "once")
    ).trim().toLowerCase();

    if (!["once", "startup"].includes(repeat)) return null;

    return {
        mode,
        repeat: mode === "once" ? "once" : repeat
    };
}

function normalizeNotification(item) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;

    const id = String(item.id ?? "").trim();
    if (!id || id.length > 120 || !/^[a-zA-Z0-9._:-]+$/.test(id)) return null;

    const title = normalizeLocalizedValue(item.title, MAX_TITLE_LENGTH);
    const message = normalizeLocalizedValue(item.message, MAX_MESSAGE_LENGTH);
    if (!title || !message) return null;

    const validFrom = normalizeDate(item.validFrom);
    const validUntil = normalizeDate(item.validUntil);
    if (validFrom === undefined || validUntil === undefined) return null;
    if (validFrom && validUntil && Date.parse(validFrom) > Date.parse(validUntil)) return null;

    const display = normalizeDisplay(item.display, item.repeat);
    if (!display) return null;

    const revision = String(item.revision ?? 1).trim();
    if (!revision || revision.length > 40) return null;

    const imageSource = item.image && typeof item.image === "object"
        ? item.image
        : {};
    const imageUrl = String(imageSource.url ?? item.imageUrl ?? "").trim();
    if (imageUrl) {
        try {
            const parsed = new URL(imageUrl);
            if (parsed.protocol !== "https:") return null;
        } catch {
            return null;
        }
    }

    const actionSources = Array.isArray(item.actions)
        ? item.actions
        : item.action && typeof item.action === "object"
            ? [item.action]
            : [];
    const actions = actionSources
        .slice(0, MAX_ACTIONS)
        .map(actionSource => {
            if (!actionSource || typeof actionSource !== "object") return null;
            const actionLabel = normalizeLocalizedValue(actionSource.label, 120);
            if (!actionLabel) return null;

            const actionType = String(
                actionSource.type ?? (actionSource.url ? "link" : "")
            ).trim().toLowerCase();
            if (actionType === "link") {
                const actionUrl = String(actionSource.url ?? "").trim();
                if (!actionUrl) return null;
                try {
                    const parsed = new URL(actionUrl);
                    if (parsed.protocol !== "https:") return null;
                } catch {
                    return null;
                }
                return { type: "link", label: actionLabel, url: actionUrl };
            }

            if (actionType === "command") {
                const command = String(actionSource.command ?? "").trim();
                if (command !== "salesforce.updateArticles") return null;
                return { type: "command", label: actionLabel, command };
            }

            return null;
        })
        .filter(Boolean);

    const priority = Number.isFinite(Number(item.priority))
        ? Math.max(-1000, Math.min(1000, Number(item.priority)))
        : 0;

    return {
        id,
        revision,
        enabled: item.enabled !== false,
        validFrom,
        validUntil,
        display,
        title,
        message,
        imageUrl: imageUrl || null,
        imageAlt: normalizeLocalizedValue(
            imageSource.alt ?? item.imageAlt ?? "",
            300
        ),
        actions,
        action: actions[0] ?? null,
        priority
    };
}

export function normalizeNotificationConfig(payload) {
    const source = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.notifications)
            ? payload.notifications
            : [];

    return source
        .slice(0, MAX_NOTIFICATIONS)
        .map(normalizeNotification)
        .filter(Boolean);
}

export function isNotificationActive(notification, now = Date.now()) {
    if (!notification?.enabled) return false;
    if (notification.validFrom && now < Date.parse(notification.validFrom)) return false;
    if (notification.validUntil && now > Date.parse(notification.validUntil)) return false;
    return true;
}

async function loadRemoteNotifications() {
    const now = Date.now();
    if (remoteCache && remoteCache.expiresAt > now) return remoteCache.notifications;
    if (remoteFetchPromise) return remoteFetchPromise;

    remoteFetchPromise = (async () => {
        const previousNotifications = remoteCache?.notifications ?? [];
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

        try {
            const response = await fetch(getNotificationUrl(), {
                cache: "no-store",
                headers: {
                    Accept: "application/json",
                    "User-Agent": "ProjectBuilder"
                },
                signal: controller.signal
            });
            if (!response.ok) throw new Error(`GitHub antwortete mit HTTP ${response.status}`);

            const notifications = normalizeNotificationConfig(await response.json());
            remoteCache = {
                notifications,
                expiresAt: Date.now() + CACHE_DURATION_MS
            };
            return notifications;
        } catch (error) {
            console.warn("Remote-Benachrichtigungen konnten nicht geladen werden:", error.message);
            remoteCache = {
                notifications: previousNotifications,
                expiresAt: Date.now() + FAILURE_CACHE_DURATION_MS
            };
            return previousNotifications;
        } finally {
            clearTimeout(timeout);
            remoteFetchPromise = null;
        }
    })();

    return remoteFetchPromise;
}

export async function getActiveNotifications(now = Date.now()) {
    const notifications = await loadRemoteNotifications();
    return notifications
        .filter(notification => isNotificationActive(notification, now))
        .sort((left, right) => right.priority - left.priority);
}

function readState() {
    try {
        const parsed = JSON.parse(fs.readFileSync(getStatePath(), "utf8"));
        if (!parsed || typeof parsed !== "object") return { version: 1, shown: {}, suppressed: {} };
        return {
            version: 1,
            shown: parsed.shown && typeof parsed.shown === "object" ? parsed.shown : {},
            suppressed: parsed.suppressed && typeof parsed.suppressed === "object"
                ? parsed.suppressed
                : {}
        };
    } catch {
        return { version: 1, shown: {}, suppressed: {} };
    }
}

function writeState(state) {
    const statePath = getStatePath();
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2), "utf8");
}

function getNotificationStateKey(notification) {
    return `${notification.id}@${notification.revision}`;
}

export async function claimNotification(id, revision = "1") {
    const notifications = await getActiveNotifications();
    const notification = notifications.find(item =>
        item.id === String(id ?? "")
        && item.revision === String(revision ?? "1")
    );

    if (!notification) return { claimed: false, reason: "not-active" };

    const state = readState();
    const stateKey = getNotificationStateKey(notification);
    const suppression = state.suppressed[stateKey];
    if (suppression) {
        const suppressionUntil = suppression.suppressedUntil
            ? Date.parse(suppression.suppressedUntil)
            : Number.POSITIVE_INFINITY;
        if (!Number.isFinite(suppressionUntil) || Date.now() <= suppressionUntil) {
            return { claimed: false, reason: "suppressed" };
        }
        delete state.suppressed[stateKey];
        try {
            writeState(state);
        } catch (error) {
            console.error("Abgelaufener Benachrichtigungsstatus konnte nicht entfernt werden:", error);
        }
    }

    const shouldRemember = notification.display.mode === "once"
        || notification.display.repeat === "once";
    if (shouldRemember) {
        if (state.shown[stateKey]) return { claimed: false, reason: "already-shown" };

        state.shown[stateKey] = {
            shownAt: new Date().toISOString()
        };
        try {
            writeState(state);
        } catch (error) {
            console.error("Benachrichtigungsstatus konnte nicht gespeichert werden:", error);
            return { claimed: false, reason: "state-unavailable" };
        }
    }

    return { claimed: true, notification };
}

export async function suppressNotification(id, revision = "1") {
    const notifications = await getActiveNotifications();
    const notification = notifications.find(item =>
        item.id === String(id ?? "")
        && item.revision === String(revision ?? "1")
    );

    if (!notification || notification.display.mode !== "period") {
        return { suppressed: false, reason: "not-period-notification" };
    }

    const state = readState();
    state.suppressed[getNotificationStateKey(notification)] = {
        suppressedAt: new Date().toISOString(),
        suppressedUntil: notification.validUntil
    };
    try {
        writeState(state);
    } catch (error) {
        console.error("Benachrichtigung konnte nicht unterdrückt werden:", error);
        return { suppressed: false, reason: "state-unavailable" };
    }

    return { suppressed: true };
}
