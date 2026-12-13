import assert from "node:assert/strict";
import test from "node:test";
import {
    normalizeNotificationConfig
} from "../utils/remoteNotifications.js";

test("accepts the allowlisted Salesforce article update command", () => {
    const [notification] = normalizeNotificationConfig({
        notifications: [{
            id: "salesforce-test",
            title: "Test",
            message: "Testmeldung",
            display: "period",
            actions: [{
                type: "command",
                command: "salesforce.updateArticles",
                label: "Artikel aktualisieren"
            }]
        }]
    });

    assert.deepEqual(notification.actions, [{
        type: "command",
        command: "salesforce.updateArticles",
        label: "Artikel aktualisieren"
    }]);
});

test("ignores commands outside the allowlist", () => {
    const [notification] = normalizeNotificationConfig({
        notifications: [{
            id: "unsafe-test",
            title: "Test",
            message: "Testmeldung",
            display: "period",
            actions: [{
                type: "command",
                command: "shell.execute",
                label: "Nicht ausführen"
            }]
        }]
    });

    assert.deepEqual(notification.actions, []);
});

test("keeps HTTPS action links compatible with the legacy action property", () => {
    const [notification] = normalizeNotificationConfig({
        notifications: [{
            id: "link-test",
            title: "Test",
            message: "Testmeldung",
            display: "once",
            action: {
                label: "Dokument öffnen",
                url: "https://example.com/document"
            }
        }]
    });

    assert.deepEqual(notification.actions, [{
        type: "link",
        label: "Dokument öffnen",
        url: "https://example.com/document"
    }]);
    assert.deepEqual(notification.action, notification.actions[0]);
});
