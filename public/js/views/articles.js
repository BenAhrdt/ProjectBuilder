import * as i18n from "../utils/i18n.js";
import {
    showAlert,
    showConfirm,
    showPrompt,
    showChoice
} from "../utils/modal.js";
import * as router from "../router.js";
import { offerSalesforceConnection } from "../utils/salesforceConnection.js";
import {
    showSalesforceProgress,
    finishSalesforceProgress
} from "../utils/salesforceProgress.js";

await i18n.loadLanguage();

const view = document.getElementById("view");
let salesforceAvailability = null;
const ARTICLE_PAGE_SIZE = 100;
let displayedArticles = [];
let articleTotalCount = 0;
let articleOffset = 0;
let articleSearchRequestId = 0;
let activeArticleInfoCard = null;
let articleInfoDismissalRegistered = false;

async function renderView() {

    hideArticleInfoCard(true);

    // --------------------------------------------------
    // Artikel laden
    // --------------------------------------------------

    const articlePage =
        await loadArticlePage({ search: "", offset: 0 });

    const articles =
        articlePage.articles;

    displayedArticles = articles;
    articleTotalCount = articlePage.total;
    articleOffset = articlePage.offset;

    // --------------------------------------------------
    // Rendern
    // --------------------------------------------------

    view.innerHTML = `

        <div id="articles-header" class="view-header">
            <span class="header-text">
                ${i18n.t("articles.articles")}
            </span>
            <div id="articles-meta-infomrations" class="meta-informations">
                ${i18n.t("articles.articleCount")}: ${articleTotalCount}
            </div>
        </div>

        <div id="articles-left" class="view-left"></div>

        <div id="articles-content" class="view-content">

            <div class="articles-toolbar">
                <button id="add-article-button">
                    + ${i18n.t("articles.addArticle")}
                </button>
                <div class="articles-toolbar-search">
                    <div class="searchBox">
                        <input id="articles-search" type="text" placeholder="${i18n.t("articles.search")}...">
                    </div>
                </div>
                <div class="articles-header-actions">
                    <button id="import-salesforce-pricebook" type="button">
                        <span class="article-salesforce-button-icon">SF</span>
                        ${i18n.t("articles.importSalesforcePricebook")}
                    </button>
                    ${articles.length > 0 ? `
                        <button id="check-salesforce-availability" type="button">
                            <span class="article-salesforce-button-icon">SF</span>
                            ${i18n.t("articles.checkSalesforceAvailability")}
                        </button>
                    ` : ""}
                    ${articles.length > 0 ? `
                        <button id="clear-articles-button" type="button">
                            ${i18n.t("articles.clearList")}
                        </button>
                    ` : ""}
                </div>
            </div>

            <div id="article-form-container" class="hidden">

                <div class="article-form">

                    <input
                        id="manual-article-number"
                        type="text"
                        placeholder="${i18n.t("articles.articleNumber")}"
                    >

                    <input
                        id="manual-article-name"
                        type="text"
                        placeholder="${i18n.t("articles.name")}"
                    >

                    <input
                        id="manual-article-price"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="${i18n.t("articles.price")}"
                    >

                    <input
                        id="manual-article-discount-group"
                        type="text"
                        placeholder="${i18n.t("articles.discountGroup")}"
                    >

                    <textarea
                        id="manual-article-description"
                        aria-label="${i18n.t("articles.description")}"
                        placeholder="${i18n.t("articles.descriptionPlaceholder")}"
                    ></textarea>

                    <button id="save-manual-article-button">
                        ${i18n.t("common.save")}
                    </button>

                    <button
                        id="cancel-manual-article-button"
                        type="button"
                    >
                        ${i18n.t("common.cancel")}
                    </button>

                </div>

            </div>

            <div class="articles-table-scroll">
            <table class="articles-table">

                <thead>

                    <tr>

                        <th>
                            ${i18n.t("articles.articleNumber")}
                        </th>

                        <th>
                            ${i18n.t("articles.name")}
                        </th>

                        <th>
                            ${i18n.t("articles.description")}
                        </th>

                        <th>${i18n.t("articles.salesCategory")}</th>

                        <th>
                            ${i18n.t("articles.discountGroup")}
                        </th>

                        <th>${i18n.t("articles.gridVisItems")}</th>

                        <th>
                            ${i18n.t("articles.price")}
                        </th>

                    </tr>

                </thead>

                <tbody>

                    ${renderArticleRows(articles)}

                </tbody>

            </table>
            </div>
            <div id="articles-pagination" class="articles-pagination" aria-live="polite"></div>

        </div>

        <div id="articles-right" class="view-right"></div>

    `;

    generateHandler();
    renderArticlePagination();

    const pendingSearch = sessionStorage.getItem("projectbuilder.pendingArticleSearch");
    if (pendingSearch) {
        sessionStorage.removeItem("projectbuilder.pendingArticleSearch");
        const searchInput = document.getElementById("articles-search");
        searchInput.value = pendingSearch;
        searchInput.dispatchEvent(new Event("input"));
        searchInput.focus();
    }
}

function generateHandler() {

    const searchInput =
        document.getElementById(
            "articles-search"
        );

    searchInput.addEventListener(
        "input",
        async () => {

            const value =
                searchInput.value;

            const requestId = ++articleSearchRequestId;
            const articlePage =
                await loadArticlePage({ search: value, offset: 0 });

            if (requestId !== articleSearchRequestId) return;
            renderArticles(
                articlePage.articles,
                articlePage.total,
                articlePage.offset
            );

        }
    );

    const addArticleButton =
        document.getElementById(
            "add-article-button"
        );

    const articleFormContainer =
        document.getElementById(
            "article-form-container"
        );

    addArticleButton.addEventListener(
        "click",
        () => {

            articleFormContainer.classList.toggle(
                "hidden"
            );

        }
    );

    const clearArticlesButton =
        document.getElementById(
            "clear-articles-button"
        );

    clearArticlesButton?.addEventListener(
        "click",
        clearArticles
    );

    document.getElementById("check-salesforce-availability")?.addEventListener(
        "click",
        checkSalesforceAvailability
    );

    document.getElementById("import-salesforce-pricebook")?.addEventListener(
        "click",
        importSalesforcePricebook
    );

    const saveManualArticleButton =
        document.getElementById(
            "save-manual-article-button"
        );

    saveManualArticleButton.addEventListener(
        "click",
        saveManualArticle
    );

    const cancelManualArticleButton =
        document.getElementById(
            "cancel-manual-article-button"
        );

    cancelManualArticleButton.addEventListener(
        "click",
        closeManualArticleForm
    );

    attachArticlePriceHandlers();
    attachDiscountGroupHandlers();
    attachSalesCategoryHandlers();
    attachGridVisItemHandlers();
    attachArticleDeleteHandlers();
    attachArticleInfoHandlers();
    registerArticleInfoDismissal();

}

async function loadArticlePage({ search = "", offset = 0 } = {}) {

    const response =
        await fetch(
            `/api/articles?limit=${ARTICLE_PAGE_SIZE}&offset=${Math.max(Number(offset) || 0, 0)}&search=${encodeURIComponent(search)}`
        );

    const articles =
        await response.json();

    return {
        articles,
        total: Number(response.headers.get("X-Total-Count")) || articles.length,
        offset: Math.max(Number(offset) || 0, 0)
    };

}

async function loadArticlesForCurrentSearch() {

    const searchInput =
        document.getElementById(
            "articles-search"
        );

    const search =
        searchInput?.value ?? "";

    return loadArticlePage({ search, offset: articleOffset });

}

async function refreshArticles() {

    const articlePage =
        await loadArticlesForCurrentSearch();

    renderArticles(
        articlePage.articles,
        articlePage.total,
        articlePage.offset
    );

}

async function saveManualArticle() {

    const articleNumber =
        document.getElementById(
            "manual-article-number"
        ).value.trim();

    const manufacturerType =
        document.getElementById(
            "manual-article-name"
        ).value.trim();

    const rawPrice =
        document.getElementById(
            "manual-article-price"
        ).value.trim();

    const discountGroup =
        document.getElementById(
            "manual-article-discount-group"
        ).value.trim();

    const description =
        document.getElementById(
            "manual-article-description"
        ).value.trim();

    if (!articleNumber || !manufacturerType) {

        await showAlert(
            i18n.t("articles.requiredFields")
        );

        return;

    }

    const normalizedPrice =
        rawPrice.replace(",", ".");

    if (
        normalizedPrice !== ""
        && Number.isNaN(Number(normalizedPrice))
    ) {

        await showAlert(
            i18n.t("articles.invalidPrice")
        );

        return;

    }

    const response =
        await fetch(
            "/api/articles",
            {
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/json"
                },
                body: JSON.stringify({
                    articleNumber,
                    manufacturerType,
                    listPrice:
                        normalizedPrice === ""
                            ? null
                            : Number(normalizedPrice),
                    listPriceCurrency:
                        "EUR",
                    discountGroup,
                    description
                })
            }
        );

    const result =
        await response.json();

    if (
        !response.ok
        || !result.success
    ) {

        await showAlert(
            result.error
            || i18n.t("articles.saveFailed")
        );

        return;

    }

    await renderView();

    closeManualArticleForm();

}

function closeManualArticleForm() {

    [
        "manual-article-number",
        "manual-article-name",
        "manual-article-price",
        "manual-article-discount-group",
        "manual-article-description"
    ].forEach(id => {

        document.getElementById(id).value =
            "";

    });

    document
        .getElementById(
            "article-form-container"
        )
        .classList.add(
            "hidden"
        );

}

function renderArticles(articles, total = articles.length, offset = 0) {

    hideArticleInfoCard(true);
    displayedArticles = articles;
    articleTotalCount = total;
    articleOffset = offset;

    const tbody =
        document.querySelector(
            ".articles-table tbody"
        );

    tbody.innerHTML =
        renderArticleRows(articles);

    attachArticlePriceHandlers();
    attachDiscountGroupHandlers();
    attachSalesCategoryHandlers();
    attachGridVisItemHandlers();
    attachArticleDeleteHandlers();
    attachArticleInfoHandlers();
    renderArticlePagination();

}

function renderArticleRows(articles) {
    return articles.map(article => `

            <tr>

                <td data-label="${i18n.t("articles.articleNumber")}">
                    ${renderArticleNumber(article)}
                </td>

                <td data-label="${i18n.t("articles.name")}">
                    ${article.manufacturerType ?? ""}
                </td>

                <td data-label="${i18n.t("articles.description")}">
                    <span
                        class="article-description-text"
                        title="${escapeHtml(article.description ?? "") }"
                    >${article.description ?? ""}</span>
                </td>

                <td data-label="${i18n.t("articles.salesCategory")}">${renderSalesCategory(article)}</td>

                <td data-label="${i18n.t("articles.discountGroup")}">
                    ${renderDiscountGroup(article)}
                </td>

                <td data-label="${i18n.t("articles.gridVisItems")}">${renderGridVisItems(article)}</td>

                <td data-label="${i18n.t("articles.price")}">
                    ${renderArticlePrice(article)}
                </td>

            </tr>

        `).join("");

}

function renderArticlePagination() {

    const container = document.getElementById("articles-pagination");
    if (!container) return;

    const pageCount = Math.max(
        Math.ceil(articleTotalCount / ARTICLE_PAGE_SIZE),
        1
    );
    const currentPage = Math.floor(articleOffset / ARTICLE_PAGE_SIZE) + 1;

    if (articleTotalCount <= ARTICLE_PAGE_SIZE) {
        container.hidden = true;
        container.innerHTML = "";
        return;
    }

    container.hidden = false;
    container.innerHTML = `
        <button id="articles-page-previous" type="button" ${currentPage <= 1 ? "disabled" : ""}>
            ${i18n.t("articles.pagePrevious")}
        </button>
        <span>${i18n.t("articles.pageInfo")
            .replace("{page}", currentPage)
            .replace("{pages}", pageCount)
            .replace("{count}", articleTotalCount)}</span>
        <button id="articles-page-next" type="button" ${currentPage >= pageCount ? "disabled" : ""}>
            ${i18n.t("articles.pageNext")}
        </button>
    `;

    document.getElementById("articles-page-previous")?.addEventListener("click", () => {
        loadArticlePageAndRender(articleOffset - ARTICLE_PAGE_SIZE);
    });
    document.getElementById("articles-page-next")?.addEventListener("click", () => {
        loadArticlePageAndRender(articleOffset + ARTICLE_PAGE_SIZE);
    });

}

async function loadArticlePageAndRender(offset) {

    const search = document.getElementById("articles-search")?.value ?? "";
    const articlePage = await loadArticlePage({
        search,
        offset: Math.max(offset, 0)
    });

    renderArticles(
        articlePage.articles,
        articlePage.total,
        articlePage.offset
    );

}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>\"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[character]));
}

function renderArticleNumber(article) {

    const liveAvailability = salesforceAvailability?.get(String(article.articleNumber));
    const isGridVisArticle = String(article.manufacturerType ?? "")
        .trim()
        .toLowerCase()
        .includes("gridvis");
    const imageUrl = isGridVisArticle
        ? "/icons/gridvis-light.png"
        : article.productImageUrl;
    const productImage = imageUrl
        ? `
            <img
                class="article-product-image"
                src="${escapeHtml(imageUrl)}"
                alt=""
                loading="lazy"
                decoding="async"
            >
        `
        : `<span class="article-product-image article-product-image-placeholder" aria-hidden="true"></span>`;
    let storedCurrencies = [];
    try {
        storedCurrencies = JSON.parse(article.salesforceCurrencies || "[]");
    } catch {
        storedCurrencies = [];
    }
    const currencies = liveAvailability?.currencies ?? storedCurrencies;
    const wasChecked = Boolean(
        salesforceAvailability
        || article.salesforceAvailabilityCheckedAt
        || article.salesforceImportedAt
    );
    const isAvailable = Boolean(liveAvailability) || (
        !salesforceAvailability
        && wasChecked
        && Number(article.salesforceActive) === 1
    );
    const salesStatusKind = article.salesforceSalesStatusKind || (
        article.salesforceSalesStatusWarning ? "blocked" : "active"
    );
    const salesStatusMessageKey = salesStatusKind === "expiring"
        ? "articles.salesStatusExpiring"
        : salesStatusKind === "blocked"
            ? "articles.salesStatusNotForSale"
            : "articles.salesStatusApproved";
    const salesStatusStateTitle = i18n.t(salesStatusMessageKey);
    const salesStatusWarningDate = formatSalesforceStatusDate(
        article.salesforceDiscontinuationDate
    );
    const salesStatusTitle = [
        salesStatusStateTitle,
        article.salesforceSalesStatus
            ? `${i18n.t("articles.salesforceSalesStatus")}: ${article.salesforceSalesStatus}`
            : "",
        salesStatusWarningDate
            ? `${i18n.t("articles.discontinuationDate")}: ${salesStatusWarningDate}`
            : ""
    ].filter(Boolean).join(" · ");
    const salesStatusBadgeClass = salesStatusKind === "expiring"
        ? "article-salesforce-badge-status-expiring"
        : salesStatusKind === "blocked"
            ? "article-salesforce-badge-status-blocked"
            : "article-salesforce-badge-status-active";
    const badge = isAvailable
        ? `<span class="article-salesforce-badge article-salesforce-badge-available ${salesStatusBadgeClass}"
                 title="${escapeHtml([
                     i18n.t("articles.salesforceAvailable").replace("{currencies}", currencies.join(", ") || "–"),
                     salesStatusTitle
                 ].filter(Boolean).join(" · "))}">SF</span>`
        : wasChecked
            ? `<span class="article-salesforce-badge article-salesforce-badge-missing"
                     title="${i18n.t("articles.salesforceMissing")}">SF</span>`
            : "";

    return `
        <div class="article-number-actions">
            <span class="article-number-value">
                <span>${escapeHtml(article.articleNumber ?? "")}</span>
                ${productImage}
            </span>
            ${badge}
            ${renderArticleInfoButton(article)}
            <button
                class="article-delete-button"
                type="button"
                data-article-number="${article.articleNumber ?? ""}"
                title="${i18n.t("articles.deleteArticle")}"
            >
                ${i18n.t("articles.remove")}
            </button>
        </div>
        ${renderSalesStatusInfo(article)}
    `;

}

function renderArticleInfoButton(article) {

    const label = i18n.t("project.openArticleInfo");

    return `
        <button
            class="article-info-button article-global-info-button"
            type="button"
            data-article-number="${escapeHtml(article.articleNumber ?? "")}"
            aria-expanded="false"
            aria-label="${escapeHtml(label)}"
            title="${escapeHtml(label)}"
        ><svg class="article-info-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="10" fill="currentColor"></circle>
            <circle cx="12" cy="7.5" r="1.35" fill="#fff"></circle>
            <path d="M10.7 10.5h2.6v7h-2.6z" fill="#fff"></path>
        </svg></button>
    `;

}

function attachArticleInfoHandlers() {

    document
        .querySelectorAll(".articles-table .article-global-info-button")
        .forEach(button => {
            button.addEventListener("click", event => {
                event.stopPropagation();

                const article = displayedArticles.find(item =>
                    String(item.articleNumber) === String(button.dataset.articleNumber)
                );

                if (!article) return;

                if (
                    activeArticleInfoCard
                    && activeArticleInfoCard.dataset.articleNumber
                        === String(article.articleNumber)
                ) {
                    hideArticleInfoCard();
                    return;
                }

                showArticleInfoCard(article, button);
            });
        });

}

function registerArticleInfoDismissal() {

    if (articleInfoDismissalRegistered) return;

    articleInfoDismissalRegistered = true;

    document.addEventListener("pointerdown", event => {
        if (!activeArticleInfoCard) return;
        if (activeArticleInfoCard.contains(event.target)) return;
        if (event.target.closest?.(".article-global-info-button")) return;

        hideArticleInfoCard();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") hideArticleInfoCard();
    });

}

function showArticleInfoCard(article, triggerElement) {

    hideArticleInfoCard(true);

    const origin = [article.originCountry, article.originRegion]
        .filter(Boolean)
        .join(" / ");
    const rows = [
        [i18n.t("articles.price"), formatArticleInfoPrice(
            article.listPrice,
            article.listPriceCurrency || "EUR"
        )],
        [i18n.t("articles.discountGroup"), article.discountGroup],
        [i18n.t("articles.gridVisItems"), article.gridVisItems === null
            || article.gridVisItems === undefined
            ? ""
            : `${article.gridVisItems} / ${i18n.t("project.unit")}`],
        [i18n.t("articles.manufacturer"), article.manufacturerName],
        [i18n.t("articles.quantityUnit"), article.quantityUnit],
        [i18n.t("articles.ean"), article.ean],
        [i18n.t("articles.origin"), origin],
        [i18n.t("articles.intrastatNumber"), article.intrastatNumber],
        [i18n.t("articles.salesforceFamily"), article.salesforceFamily],
        [i18n.t("articles.productType"), article.salesforceProductType],
        [i18n.t("articles.salesforceSalesStatus"), article.salesforceSalesStatus],
        [i18n.t("articles.discontinuationDate"), formatSalesforceStatusDate(
            article.salesforceDiscontinuationDate
        )]
    ].filter(([, value]) => value !== "" && value !== null && value !== undefined);

    const imageUrl = article.productImageUrl
        || (String(article.manufacturerType ?? "")
            .trim()
            .toLowerCase()
            .includes("gridvis")
            ? "/icons/gridvis-light.png"
            : "/icons/article.png");
    const card = document.createElement("aside");
    card.className = "node-article-info-card";
    card.dataset.articleNumber = String(article.articleNumber ?? "");
    card.setAttribute("role", "dialog");
    card.innerHTML = `
        <div class="node-article-info-content">
            <div class="node-article-info-header">
                <img src="${escapeHtml(imageUrl)}" alt="">
                <div>
                    <strong>${escapeHtml(article.articleNumber)}</strong>
                    <span>${escapeHtml(article.manufacturerType)}</span>
                </div>
            </div>
            ${rows.length ? `
                <dl class="node-article-info-list">
                    ${rows.map(([label, value]) => `
                        <div>
                            <dt>${escapeHtml(label)}</dt>
                            <dd>${escapeHtml(value)}</dd>
                        </div>
                    `).join("")}
                </dl>
            ` : ""}
            ${article.description ? `
                <div class="node-article-info-description">
                    <strong>${escapeHtml(i18n.t("articles.description"))}</strong>
                    <p>${escapeHtml(article.description)}</p>
                </div>
            ` : ""}
        </div>
    `;

    document.body.append(card);
    activeArticleInfoCard = card;
    triggerElement.setAttribute("aria-expanded", "true");
    triggerElement.setAttribute("title", i18n.t("project.closeArticleInfo"));
    triggerElement.setAttribute("aria-label", i18n.t("project.closeArticleInfo"));
    positionArticleInfoCard(card, triggerElement);
    requestAnimationFrame(() => card.classList.add("visible"));

}

function hideArticleInfoCard(immediate = false) {

    const card = activeArticleInfoCard;

    if (!card) return;

    activeArticleInfoCard = null;
    document
        .querySelectorAll(".articles-table .article-info-button[aria-expanded='true']")
        .forEach(button => {
            button.setAttribute("aria-expanded", "false");
            button.setAttribute("title", i18n.t("project.openArticleInfo"));
            button.setAttribute("aria-label", i18n.t("project.openArticleInfo"));
        });

    if (immediate) {
        card.remove();
        return;
    }

    card.classList.remove("visible");
    setTimeout(() => card.remove(), 120);

}

function positionArticleInfoCard(card, triggerElement) {

    const margin = 12;
    const anchor = triggerElement.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const maxLeft = Math.max(margin, window.innerWidth - cardRect.width - margin);
    const maxTop = Math.max(margin, window.innerHeight - cardRect.height - margin);
    const clampLeft = value => Math.min(Math.max(margin, value), maxLeft);
    const clampTop = value => Math.min(Math.max(margin, value), maxTop);
    const rightPosition = anchor.right + margin;
    const leftPosition = anchor.left - cardRect.width - margin;
    const fitsRight = rightPosition <= maxLeft;
    const fitsLeft = leftPosition >= margin;
    const opensRight = fitsRight || !fitsLeft;
    const edgeTop = clampTop(
        anchor.top + anchor.height / 2 - cardRect.height / 2
    );
    const edgeAnchorY = anchor.top + anchor.height / 2;

    card.classList.toggle("edge-positioned", !fitsRight && !fitsLeft);
    card.classList.toggle("opens-right", opensRight);
    card.classList.toggle("opens-left", !opensRight);
    card.style.setProperty(
        "--article-info-anchor-y",
        `${Math.min(
            Math.max(18, edgeAnchorY - edgeTop),
            Math.max(18, cardRect.height - 18)
        )}px`
    );
    card.style.left = `${clampLeft(opensRight ? rightPosition : leftPosition)}px`;
    card.style.top = `${edgeTop}px`;

}

function formatArticleInfoPrice(value, currency) {

    if (
        value === null
        || value === undefined
        || value === ""
        || !Number.isFinite(Number(value))
    ) return "";

    return Number(value).toLocaleString(i18n.getCurrentLanguage(), {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}

function renderSalesStatusInfo(article) {
    const hasStatus = Boolean(
        article.salesforceSalesStatus
        || article.salesforceDiscontinuationDate
        || article.salesforceSalesStatusWarning
    );
    if (!hasStatus) return "";

    const kind = article.salesforceSalesStatusKind || (
        article.salesforceSalesStatusWarning ? "blocked" : "active"
    );
    if (kind === "active" && !article.salesforceSalesStatusWarning) return "";
    const messageKey = kind === "expiring"
        ? "articles.salesStatusExpiring"
        : kind === "blocked"
            ? "articles.salesStatusNotForSale"
            : "articles.salesStatusApproved";
    const symbol = kind === "expiring" ? "⚠" : kind === "blocked" ? "−" : "✓";
    const status = String(article.salesforceSalesStatus ?? "").trim();
    const date = formatSalesforceStatusDate(article.salesforceDiscontinuationDate);

    return `
        <div class="article-sales-status-info article-sales-status-info-${kind}">
            <span class="article-sales-status-info-symbol" aria-hidden="true">${symbol}</span>
            <span class="article-sales-status-info-content">
                <strong>${escapeHtml(i18n.t(messageKey))}</strong>
                ${status ? `<span>${escapeHtml(status)}</span>` : ""}
                ${date ? `<span>${escapeHtml(i18n.t("articles.discontinuationDate"))}: ${escapeHtml(date)}</span>` : ""}
            </span>
        </div>
    `;
}

function formatSalesforceStatusDate(value) {
    const rawValue = String(value ?? "").trim();
    if (!rawValue) return "";

    const datePart = rawValue.slice(0, 10);
    const date = new Date(`${datePart}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return rawValue;

    return new Intl.DateTimeFormat(i18n.getCurrentLanguage(), {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "UTC"
    }).format(date);
}

async function checkSalesforceAvailability() {
    const button = document.getElementById("check-salesforce-availability");
    if (!button) return;

    const originalContent = button.innerHTML;
    button.disabled = true;
    button.textContent = i18n.t("articles.checkingSalesforceAvailability");
    const progress =
        showSalesforceProgress("article-check");
    try {
        const articles = await fetch("/api/articles").then(response => response.json());
        const response = await fetch("/api/salesforce/articles/availability", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                articleNumbers: articles.map(article => article.articleNumber),
                language: i18n.getCurrentLanguage()
            })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || i18n.t("articles.salesforceCheckFailed"));

        await finishSalesforceProgress(
            progress
        );

        salesforceAvailability = new Map(
            result.available.map(item => [String(item.articleNumber), item])
        );
        await refreshArticles();
        await showAlert(
            i18n.t("articles.salesforceCheckResult")
                .replace("{available}", result.available.length)
                .replace("{checked}", result.checked)
                .replace("{missing}", result.missing.length)
                .replace("{pricebook}", result.pricebookName)
        );
    } catch (error) {
        progress.close();
        if (await offerSalesforceConnection(error)) {
            button.disabled = false;
            button.innerHTML = originalContent;
            return checkSalesforceAvailability();
        }
        await showAlert(error.message || i18n.t("articles.salesforceCheckFailed"));
    } finally {
        progress.close();
        button.disabled = false;
        button.innerHTML = originalContent;
    }
}

async function importSalesforcePricebook() {
    const button = document.getElementById("import-salesforce-pricebook");
    if (!button) return;

    const originalContent = button.innerHTML;
    let progress = null;
    button.disabled = true;
    button.textContent = i18n.t("articles.loadingSalesforcePricebooks");
    try {
        const response = await fetch("/api/salesforce/pricebooks");
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || i18n.t("articles.salesforceImportFailed"));

        const recommendedPricebook = result.pricebooks.find(
            book => book.name === "Janitza Electronics (1100)"
        );
        if (!recommendedPricebook) {
            throw new Error(i18n.t("articles.defaultSalesforcePricebookMissing"));
        }

        let pricebook = recommendedPricebook;
        let currencyIsoCode = "EUR";
        if (i18n.getCurrentLanguage() !== "de") {
            const pricebooks = [...result.pricebooks].sort((first, second) =>
                Number(second.id === recommendedPricebook.id) - Number(first.id === recommendedPricebook.id)
            );
            const pricebookId = await showChoice(
                i18n.t("articles.selectSalesforcePricebook"),
                {
                    title: i18n.t("articles.importSalesforcePricebook"),
                    choiceLayout: "list",
                    choices: pricebooks.map(book => ({
                        label: `${book.name}${book.id === recommendedPricebook.id ? ` (${i18n.t("common.recommended")})` : ""}`,
                        value: book.id
                    }))
                }
            );
            if (!pricebookId) return;
            pricebook = pricebooks.find(book => book.id === pricebookId);

            const preferredCurrency = result.selectedCurrency || "EUR";
            const currencies = [...pricebook.currencies].sort((first, second) =>
                Number(second.currency === preferredCurrency) - Number(first.currency === preferredCurrency)
            );
            currencyIsoCode = await showChoice(
                i18n.t("articles.selectSalesforceCurrency"),
                {
                    title: pricebook.name,
                    choices: currencies.map(item => ({
                        label: `${item.currency} · ${item.articleCount} ${i18n.t("articles.articles")}`,
                        value: item.currency
                    }))
                }
            );
            if (!currencyIsoCode) return;
        } else if (result.selectedPricebookId) {
            pricebook = result.pricebooks.find(
                book => book.id === result.selectedPricebookId
            ) ?? recommendedPricebook;
            const storedCurrencyExists = pricebook.currencies.some(
                item => item.currency === result.selectedCurrency
            );
            currencyIsoCode = storedCurrencyExists ? result.selectedCurrency : "EUR";
        }

        const confirmed = await showConfirm(
            i18n.t("articles.salesforceImportConfirm")
                .replace("{pricebook}", pricebook.name)
                .replace("{currency}", currencyIsoCode),
            {
                title: i18n.t("articles.importSalesforcePricebook"),
                confirmText: i18n.t("articles.import")
            }
        );
        if (!confirmed) return;

        button.textContent = i18n.t("articles.importingSalesforcePricebook");
        progress =
            showSalesforceProgress("article-import");
        const importResponse = await fetch("/api/salesforce/articles/import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pricebookId: pricebook.id, currencyIsoCode })
        });
        const importResult = await importResponse.json();
        if (!importResponse.ok) {
            throw new Error(importResult.error || i18n.t("articles.salesforceImportFailed"));
        }

        await finishSalesforceProgress(
            progress
        );

        salesforceAvailability = null;
        await renderView();
        await showAlert(
            i18n.t("articles.salesforceImportResult")
                .replace("{imported}", importResult.imported)
                .replace("{updated}", importResult.updated)
                .replace("{total}", importResult.total)
                .replace("{pricebook}", importResult.pricebookName)
                .replace("{currency}", importResult.currencyIsoCode)
        );
    } catch (error) {
        progress?.close();
        if (await offerSalesforceConnection(error)) {
            button.disabled = false;
            button.innerHTML = originalContent;
            return importSalesforcePricebook();
        }
        await showAlert(error.message || i18n.t("articles.salesforceImportFailed"));
    } finally {
        progress?.close();
        if (button.isConnected) {
            button.disabled = false;
            button.innerHTML = originalContent;
        }
    }
}

function renderArticlePrice(article) {

    const renderedPrice =
        formatArticlePrice(article);

    return `
        <div class="article-price-editor">
            <span>
                ${renderedPrice}
            </span>
            <button
                class="article-price-edit-button"
                type="button"
                data-article-number="${article.articleNumber ?? ""}"
                data-current-price="${article.listPrice ?? ""}"
                data-current-currency="${article.listPriceCurrency ?? "EUR"}"
                title="${i18n.t("articles.editPrice")}"
            >
                ${i18n.t("common.edit")}
            </button>
        </div>
    `;

}

function formatArticlePrice(article) {

    if (
        article.listPrice !== null
        && article.listPrice !== undefined
        && article.listPrice !== ""
        && !isNaN(article.listPrice)
    ) {

        return `
            ${article.listPrice}
            ${article.listPriceCurrency ?? ""}
        `;

    }

    return article.listPrice ?? i18n.t("articles.onRequest");

}

function attachArticlePriceHandlers() {

    document
        .querySelectorAll(
            ".article-price-edit-button"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                async event => {

                    event.stopPropagation();

                    await editArticlePrice(button);

                }
            );

        });

}

function attachArticleDeleteHandlers() {

    document
        .querySelectorAll(
            ".article-delete-button"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                async event => {

                    event.stopPropagation();

                    await deleteArticle(
                        button.dataset.articleNumber
                    );

                }
            );

        });

}

async function deleteArticle(
    articleNumber
) {

    const confirmed =
        await showConfirm(
            i18n.t("articles.deleteConfirm")
                .replace("{number}", articleNumber),
            {
                title: i18n.t("articles.deleteArticle"),
                confirmText: i18n.t("common.delete"),
                danger: true
            }
        );

    if (!confirmed) {

        return;

    }

    const response =
        await fetch(
            `/api/articles/${encodeURIComponent(articleNumber)}`,
            {
                method: "DELETE"
            }
        );

    const result =
        await response.json();

    if (
        !response.ok
        || !result.success
    ) {

        const usages =
            Array.isArray(result.usages)
                ? result.usages
                : [];

        if (usages.length > 0) {

            const projectNameCounts =
                usages.reduce((counts, usage) => {

                    counts.set(
                        usage.projectName,
                        (counts.get(usage.projectName) || 0) + 1
                    );

                    return counts;

                }, new Map());

            const selectedUsage =
                await showChoice(
                    i18n.t("articles.usedNavigationHint"),
                    {
                        title:
                            i18n.t("articles.articleInUse"),
                        cancelText:
                            i18n.t("articles.close"),
                        choices:
                            usages.map(usage => {

                                const hasDuplicateProject =
                                    projectNameCounts.get(
                                        usage.projectName
                                    ) > 1;

                                const positionLabel =
                                    usage.positionName
                                    || usage.path
                                        .split("›")
                                        .at(-1)
                                        ?.trim();

                                return {
                                    label:
                                        hasDuplicateProject
                                            ? `${usage.projectName} – ${positionLabel}`
                                            : usage.projectName,
                                    value: usage
                                };

                            })
                    }
                );

            if (selectedUsage) {

                sessionStorage.setItem(
                    "projectbuilder.pendingNodeSearch",
                    JSON.stringify({
                        projectId:
                            selectedUsage.projectId,
                        nodeId:
                            selectedUsage.nodeId
                    })
                );

                router.navigate(
                    `/project/${selectedUsage.projectId}`
                );

            }

            return;

        }

        await showAlert(
            result.error
            || i18n.t("articles.deleteFailed")
        );

        return;

    }

    salesforceAvailability = null;
    await renderView();

}

function renderDiscountGroup(article) {
    return `
        <div class="article-discount-group-editor">
            <span>${article.discountGroup || "–"}</span>
            <button
                class="article-discount-group-edit-button"
                type="button"
                data-article-number="${article.articleNumber ?? ""}"
                data-current-discount-group="${article.discountGroup ?? ""}"
                title="${i18n.t("articles.editDiscountGroup")}"
            >${i18n.t("common.edit")}</button>
        </div>
    `;
}

function renderSalesCategory(article) {
    const isManual = Number(article.salesCategoryManual) === 1;
    const category = isManual ? article.salesCategory : article.salesCategorySuggested;
    const label = category
        ? i18n.t(`articles.salesCategory.${category}`)
        : i18n.t("articles.salesCategory.unclassified");
    const source = isManual
        ? i18n.t("articles.salesCategoryManual")
        : i18n.t("articles.salesCategorySuggested");

    return `
        <div class="article-sales-category-editor">
            <span title="${source}">${label}</span>
            <button
                class="article-sales-category-edit-button"
                type="button"
                data-article-number="${article.articleNumber ?? ""}"
                title="${i18n.t("articles.editSalesCategory")}"
            >${i18n.t("common.edit")}</button>
        </div>
    `;
}

function attachSalesCategoryHandlers() {
    document.querySelectorAll(".article-sales-category-edit-button").forEach(button => {
        button.addEventListener("click", async () => {
            const category = await showChoice(i18n.t("articles.selectSalesCategory"), {
                title: `${i18n.t("articles.articleNumber")} ${button.dataset.articleNumber}`,
                choices: [
                    { value: "auto", label: i18n.t("articles.salesCategoryAutomatic") },
                    { value: "device", label: i18n.t("articles.salesCategory.device") },
                    { value: "transformer", label: i18n.t("articles.salesCategory.transformer") },
                    { value: "accessory", label: i18n.t("articles.salesCategory.accessory") },
                    { value: "other", label: i18n.t("articles.salesCategory.other") },
                    { value: "unclassified", label: i18n.t("articles.salesCategory.unclassified") }
                ]
            });
            if (!category) return;
            const response = await fetch(
                `/api/articles/${encodeURIComponent(button.dataset.articleNumber)}/sales-category`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ category })
                }
            );
            const result = await response.json();
            if (!response.ok) {
                await showAlert(result.error || i18n.t("articles.salesCategorySaveFailed"));
                return;
            }
            await refreshArticles();
        });
    });
}

function attachDiscountGroupHandlers() {
    document.querySelectorAll(".article-discount-group-edit-button").forEach(button => {
        button.addEventListener("click", async () => {
            const discountGroup = await showChoice(i18n.t("articles.selectDiscountGroup"), {
                title: `${i18n.t("articles.articleNumber")} ${button.dataset.articleNumber}`,
                choices: [
                    { value: "none", label: i18n.t("articles.noDiscountGroup") },
                    ...[1, 3, 4, 5, 6, 7, 8, 13, 14, 15, 16, 17].map(group => ({
                        value: `PG${group}`,
                        label: `PG${group}`
                    }))
                ]
            });
            if (!discountGroup) return;
            const response = await fetch(
                `/api/articles/${encodeURIComponent(button.dataset.articleNumber)}/discount-group`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ discountGroup: discountGroup === "none" ? "" : discountGroup })
                }
            );
            const result = await response.json();
            if (!response.ok) {
                await showAlert(result.error || i18n.t("articles.discountGroupSaveFailed"));
                return;
            }
            await refreshArticles();
        });
    });
}

function renderGridVisItems(article) {
    const hasValue = article.gridVisItems !== null && article.gridVisItems !== undefined;
    const value = hasValue
        ? Number(article.gridVisItems).toLocaleString(i18n.getCurrentLanguage(), { maximumFractionDigits: 2 })
        : i18n.t("articles.gridVisItemsUnchecked");
    const source = Number(article.gridVisItemsManual) === 1
        ? i18n.t("articles.gridVisItemsManual")
        : i18n.t("articles.gridVisItemsAutomatic");

    return `<div class="article-gridvis-items-editor">
        <span title="${source}">${value}</span>
        <button class="article-gridvis-items-edit-button" type="button"
            data-article-number="${article.articleNumber ?? ""}"
            data-current-items="${hasValue ? article.gridVisItems : ""}">
            ${i18n.t("common.edit")}
        </button>
    </div>`;
}

function attachGridVisItemHandlers() {
    document.querySelectorAll(".article-gridvis-items-edit-button").forEach(button => {
        button.addEventListener("click", async event => {
            event.stopPropagation();
            const rawValue = await showPrompt(
                i18n.t("articles.gridVisItemsPrompt").replace("{number}", button.dataset.articleNumber),
                {
                    title: i18n.t("articles.gridVisItems"),
                    value: button.dataset.currentItems,
                    confirmText: i18n.t("common.save")
                }
            );
            if (rawValue === null) return;
            const normalized = String(rawValue).trim().replace(",", ".");
            if (normalized !== "" && (!Number.isFinite(Number(normalized)) || Number(normalized) < 0)) {
                await showAlert(i18n.t("articles.invalidGridVisItems"));
                return;
            }
            const response = await fetch(`/api/articles/${encodeURIComponent(button.dataset.articleNumber)}/gridvis-items`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ gridVisItems: normalized === "" ? null : Number(normalized) })
            });
            const result = await response.json();
            if (!response.ok) {
                await showAlert(result.error || i18n.t("articles.gridVisItemsSaveFailed"));
                return;
            }
            await refreshArticles();
        });
    });
}

async function clearArticles() {

    const confirmed =
        await showConfirm(
            i18n.t("articles.clearListConfirm"),
            {
                title: i18n.t("articles.clearList"),
                confirmText: i18n.t("articles.clearList"),
                danger: true
            }
        );

    if (!confirmed) {

        return;

    }

    const response =
        await fetch(
            "/api/articles",
            {
                method: "DELETE"
            }
        );

    const result =
        await response.json();

    if (
        !response.ok
        || !result.success
    ) {

        if (result.code === "ARTICLES_IN_USE") {
            if (result.unusedArticleCount <= 0) {
                await showAlert(
                    i18n.t("articles.noUnusedArticles")
                        .replace("{used}", result.usedArticleCount)
                        .replace("{positions}", result.positionCount)
                );
                return;
            }

            const deleteUnused = await showConfirm(
                i18n.t("articles.deleteUnusedConfirm")
                    .replace("{unused}", result.unusedArticleCount)
                    .replace("{used}", result.usedArticleCount)
                    .replace("{positions}", result.positionCount),
                {
                    title: i18n.t("articles.deleteUnused"),
                    confirmText: i18n.t("articles.deleteUnused"),
                    danger: true
                }
            );
            if (!deleteUnused) return;

            const unusedResponse = await fetch("/api/articles?unused=true", {
                method: "DELETE"
            });
            const unusedResult = await unusedResponse.json();
            if (!unusedResponse.ok || !unusedResult.success) {
                await showAlert(unusedResult.error || i18n.t("articles.clearListFailed"));
                return;
            }

            salesforceAvailability = null;
            await renderView();
            await showAlert(
                i18n.t("articles.deleteUnusedResult")
                    .replace("{deleted}", unusedResult.deletedArticles)
                    .replace("{protected}", unusedResult.protectedArticles)
            );
            return;
        }

        await showAlert(
            result.error
            || i18n.t("articles.clearListFailed")
        );

        return;

    }

    salesforceAvailability = null;
    await renderView();

}

async function editArticlePrice(button) {

    const articleNumber =
        button.dataset.articleNumber;

    const currentPrice =
        button.dataset.currentPrice;

    const currentCurrency =
        button.dataset.currentCurrency || "EUR";

    const newPrice =
        await showPrompt(
            i18n.t("articles.newPricePrompt")
                .replace("{number}", articleNumber),
            {
                title: i18n.t("articles.editPrice"),
                value:
                    currentPrice && !isNaN(currentPrice)
                        ? currentPrice
                        : "",
                confirmText: i18n.t("common.save")
            }
        );

    if (newPrice === null) {

        return;

    }

    const trimmedPrice =
        newPrice.trim().replace(",", ".");

    if (
        trimmedPrice !== ""
        && Number.isNaN(Number(trimmedPrice))
    ) {

        await showAlert(
            i18n.t("articles.invalidPrice")
        );

        return;

    }

    const response =
        await fetch(
            `/api/articles/${encodeURIComponent(articleNumber)}/price`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type":
                        "application/json"
                },
                body: JSON.stringify({
                    listPrice:
                        trimmedPrice === ""
                            ? null
                            : Number(trimmedPrice),
                    listPriceCurrency:
                        currentCurrency
                })
            }
        );

    const result =
        await response.json();

    if (
        !response.ok
        || !result.ok
    ) {

        await showAlert(
            result.error
            || i18n.t("articles.priceSaveFailed")
        );

        return;

    }

    await refreshArticles();

}

export {
    renderView,
    importSalesforcePricebook
};
