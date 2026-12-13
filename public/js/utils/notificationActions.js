export async function executeNotificationCommand(command) {
    if (command !== "salesforce.updateArticles") {
        throw new Error("Unbekannter Benachrichtigungsbefehl.");
    }

    const router = await import("../router.js");
    const articles = await import("../views/articles.js");
    await router.navigate("/articles");
    await articles.importSalesforcePricebook();
}
