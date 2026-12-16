import * as i18n from "../utils/i18n.js";
await i18n.loadLanguage();

import * as utils from "../utils/icons.js";
import * as router from "../router.js";
import * as settings from "../utils/settings.js";
import {
    openProjectOverview
} from "./projectOverview.js";
import {
    calculateProjectPositionPricing,
    calculateStructureUnitPrice
} from "./projectPricing.js";
import {
    getCommissioningType
} from "../utils/commissioningTypes.js";
import {
    showAlert,
    showConfirm,
    showChoice,
    showSelectForm
} from "../utils/modal.js";
import {
    offerSalesforceConnection,
    withSalesforceConnectionRetry
} from "../utils/salesforceConnection.js";
import { openSalesforceCaseDialog } from "../utils/salesforceCustomers.js";

let collapsedNodes = new Set();
let currentNodes = [];
let currentArticles = [];
let currentNodeArticles = [];
let currentProject = null;
let currentProjectCustomer = null;
let currentProjectNodeLabels = [];
let currentProjectNodeLabelSettings = [];
let currentProjectNodeLabelHidden = [];
let currentProjectArticleLabels = [];
let currentProjectArticleLabelSettings = [];
let currentProjectArticleLabelHidden = [];
let currentProjectLabelTemplates = [];
let currentStructurePriceMode = "discounted";
let articleSwapMode = false;
let draggedArticleNumber = null;
let activeSalesforceProgress = null;
const pendingNodeArticleOrderRequests =
    new Set();
const pendingNodeArticleQuantityRequests =
    new Set();
const articleFavoritesStorageKey =
    "projectBuilder.articleFavorites";
const articleFavoritesCollapsedStorageKey =
    "projectBuilder.articleFavoritesCollapsed";
const projectDescriptionCollapsedStorageKey =
    "projectBuilder.projectDescriptionCollapsed";
const projectStructurePriceModeStorageKey =
    "projectBuilder.projectStructurePriceMode";
const projectStructureWidthStorageKey =
    "projectBuilder.projectStructureWidth";
const defaultProjectStructureWidth = 495;
const minimumProjectStructureWidth = 360;
const minimumProjectArticlesWidth = 480;
let activeArticleInfoCard = null;
const projectArticlePageSize = 100;
let currentArticleCatalog = [];
let currentArticleCatalogTotal = 0;
let currentArticleCatalogOffset = 0;
let currentArticleCatalogSearch = "";
let articleCatalogRequestId = 0;
const articleIconRules = [
    {
        icon: "hdr1te.png",
        keywords: [
            "1605015",
            "hdr 24v 1te",
            "hdr 24v (1te)",
            "hutschienennetzteil hdr 24v (1te)"
        ]
    },
    {
        icon: "hdr4te.png",
        keywords: [
            "1605014",
            "hdr 24v 4te",
            "hdr 24v (4te)",
            "hutschienennetzteil hdr 24v"
        ]
    },
    {
        icon: "ml301te.png",
        keywords: [
            "1605012",
            "ml30",
            "ml30 1te",
            "ml30-1te"
        ]
    },
    {
        icon: "module-ct8-lp.png",
        keywords: [
            "ct8-lp",
            "ct 8-lp",
            "ct8 lp",
            "ct 8 lp",
            "800-ct8-lp"
        ]
    },
    {
        icon: "module-ct8-a.png",
        keywords: [
            "ct8-a",
            "ct 8-a",
            "ct8 a",
            "ct 8 a",
            "800-ct8-a"
        ]
    },
    {
        icon: "module-ct24.png",
        keywords: [
            "ct24",
            "ct 24",
            "module ct24",
            "modul ct24"
        ]
    },
    {
        icon: "module-ct12.png",
        keywords: [
            "ct12",
            "ct 12",
            "module ct12",
            "modul ct12"
        ]
    },
    {
        icon: "module-di14.png",
        keywords: [
            "di14",
            "di 14",
            "module di14",
            "modul di14"
        ]
    },
    {
        icon: "module-mf8.png",
        keywords: [
            "5231249",
            "mf8",
            "mf 8",
            "module mf8",
            "modul mf8"
        ]
    },
    {
        icon: "module-96rcm.png",
        keywords: [
            "96-rcm",
            "96rcm",
            "module 96-rcm",
            "modul 96-rcm"
        ]
    },
    {
        icon: "module-96pts.png",
        keywords: [
            "96-pts",
            "96pts",
            "module 96-pts",
            "modul 96-pts"
        ]
    },
    {
        icon: "module-rj45.png",
        keywords: [
            "rj45",
            "rj 45"
        ]
    },
    {
        icon: "module-con.png",
        keywords: [
            "module con",
            "modul con",
            "con module",
            "con modul"
        ]
    },
    {
        icon: "umg96pql.png",
        keywords: [
            "umg 96-pq-l",
            "umg 96pql",
            "umg96pql",
            "96-pq-l",
            "96pql"
        ]
    },
    {
        icon: "umg96pa.png",
        keywords: [
            "umg 96-pa",
            "umg 96pa",
            "umg96pa",
            "96-pa",
            "96pa"
        ]
    },
    {
        icon: "umg96rm.png",
        keywords: [
            "umg 96-rm",
            "umg 96rm",
            "umg96rm",
            "96-rm",
            "96rm"
        ]
    },
    {
        icon: "umg96s2.png",
        keywords: [
            "umg 96-s2",
            "umg 96s2",
            "umg96s2",
            "96-s2",
            "96s2"
        ]
    },
    {
        icon: "umg96el.png",
        keywords: [
            "umg 96-el",
            "umg 96el",
            "umg96el",
            "96-el",
            "96el"
        ]
    },
    {
        icon: "umg800.png",
        keywords: [
            "umg 800",
            "umg800"
        ]
    },
    {
        icon: "umg801.png",
        keywords: [
            "umg 801",
            "umg801"
        ]
    },
    {
        icon: "umg605.png",
        keywords: [
            "umg 605",
            "umg605"
        ]
    },
    {
        icon: "umg604.png",
        keywords: [
            "umg 604",
            "umg604"
        ]
    },
    {
        icon: "umg512.png",
        keywords: [
            "umg 512",
            "umg512"
        ]
    },
    {
        icon: "umg509.png",
        keywords: [
            "umg 509",
            "umg509"
        ]
    },
    {
        icon: "umg103.png",
        keywords: [
            "umg 103",
            "umg103"
        ]
    },
    {
        icon: "rcm201rogo.png",
        keywords: [
            "rcm 201",
            "rcm201",
            "201-rogo",
            "201 rogo"
        ]
    },
    {
        icon: "rcm202ab.png",
        keywords: [
            "rcm 202",
            "rcm202",
            "202-ab",
            "202 ab"
        ]
    },
    {
        icon: "rogowski.png",
        keywords: [
            "rogowski",
            "rogo"
        ]
    },
    {
        icon: "rd96.png",
        keywords: [
            "5231212",
            "rd 96",
            "rd96"
        ]
    },
    {
        icon: "b21.png",
        keywords: [
            "b21",
            "1401353",
            "1401354",
            "1401355"
        ]
    },
    {
        icon: "b23.png",
        keywords: [
            "b23",
            "1401356",
            "1401357",
            "1401358"
        ]
    },
    {
        icon: "b24.png",
        keywords: [
            "b24",
            "1401359",
            "1401360",
            "1401361"
        ]
    },
    {
        icon: "energy-meter.png",
        keywords: [
            "energiezahler",
            "energy meter",
            "stromzahler"
        ]
    }
];

const view =
    document.getElementById(
        "view"
    );

function getProjectTab(projectId) {
    const tab = sessionStorage.getItem(`projectBuilder.projectTab.${projectId}`);
    return ["data", "structure", "files", "export"].includes(tab) ? tab : "structure";
}

function renderProjectTab(name, label, projectId) {
    const selected = getProjectTab(projectId) === name;
    return `<button id="project-tab-${name}" class="project-tab" type="button"
        role="tab" aria-selected="${selected}" aria-controls="project-panel-${name}"
        tabindex="${selected ? 0 : -1}" data-tab="${name}">${label}</button>`;
}

function registerProjectTabs(projectId) {
    const tabs = [...document.querySelectorAll(".project-tab")];
    const activate = (name, focus = true) => {
        sessionStorage.setItem(`projectBuilder.projectTab.${projectId}`, name);
        tabs.forEach(tab => {
            const selected = tab.dataset.tab === name;
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
            if (selected && focus) tab.focus();
        });
        document.querySelectorAll(".project-tab-panel").forEach(panel => {
            panel.hidden = panel.id !== `project-panel-${name}`;
        });
        if (name === "structure") requestAnimationFrame(syncArticleListHeight);
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activate(tab.dataset.tab));
        tab.addEventListener("keydown", event => {
            let targetIndex = null;
            if (event.key === "ArrowRight") targetIndex = (index + 1) % tabs.length;
            if (event.key === "ArrowLeft") targetIndex = (index - 1 + tabs.length) % tabs.length;
            if (event.key === "Home") targetIndex = 0;
            if (event.key === "End") targetIndex = tabs.length - 1;
            if (targetIndex === null) return;
            event.preventDefault();
            activate(tabs[targetIndex].dataset.tab);
        });
    });
    activate(getProjectTab(projectId), false);
}

async function renderView(
    projectId
) {

    await settings.load();

    currentStructurePriceMode =
        getProjectStructurePriceMode(
            projectId
        );

    loadCollapsedNodes(
        projectId
    );

    const response =
        await fetch(
            `/api/projects/${projectId}`
        );

    const project =
        await response.json();

    currentProject =
        project;

    articleSwapMode = false;

    const favoriteArticleNumbers = getFavoriteArticleNumberList();
    const catalogParams = new URLSearchParams({
        limit: String(projectArticlePageSize),
        offset: "0",
        search: "",
        allFields: Number(project.searchAllArticleData) === 0 ? "0" : "1"
    });
    const relevantArticleParams = new URLSearchParams({
        projectId: String(projectId),
        articleNumbers: favoriteArticleNumbers.join(",")
    });

    const [
        articleCatalogResponse,
        relevantArticlesResponse,
        customerResponse,
        nodesResponse,
        nodeArticlesResponse,
        nodeLabelsResponse,
        articleLabelsResponse,
        labelTemplatesResponse,
        projectCustomer
    ] = await Promise.all([
        fetch(`/api/articles?${catalogParams.toString()}`),
        fetch(`/api/articles?${relevantArticleParams.toString()}`),
        fetch("/api/customers"),
        fetch(`/api/projectNodes/${projectId}`),
        fetch(`/api/projectNodeArticles?projectId=${encodeURIComponent(projectId)}`),
        fetch(`/api/projectNodeLabels?projectId=${encodeURIComponent(projectId)}`),
        fetch(`/api/projectArticleLabels?projectId=${encodeURIComponent(projectId)}`),
        fetch("/api/projectNodeLabels/templates"),
        loadProjectCustomer(project.customerId)
    ]);

    const [catalogArticles, relevantArticles, customers, nodes, nodeArticles, nodeLabelData, articleLabelData, labelTemplates] =
        await Promise.all([
            articleCatalogResponse.json(),
            relevantArticlesResponse.json(),
            customerResponse.json(),
            nodesResponse.json(),
            nodeArticlesResponse.json(),
            nodeLabelsResponse.json(),
            articleLabelsResponse.json(),
            labelTemplatesResponse.json()
        ]);

    const nodeLabels = Array.isArray(nodeLabelData)
        ? nodeLabelData
        : Array.isArray(nodeLabelData?.labels) ? nodeLabelData.labels : [];

    currentArticleCatalog = Array.isArray(catalogArticles)
        ? catalogArticles
        : [];
    currentArticleCatalogTotal = Number(
        articleCatalogResponse.headers.get("X-Total-Count")
    ) || currentArticleCatalog.length;
    currentArticleCatalogOffset = 0;
    currentArticleCatalogSearch = "";
    currentArticles = mergeArticleRecords(
        Array.isArray(relevantArticles) ? relevantArticles : [],
        currentArticleCatalog
    );

    currentProjectCustomer =
        projectCustomer;

    currentNodes =
        nodes;

    const pendingNodeSearch = getPendingNodeSearch(projectId);
    if (pendingNodeSearch) {
        let targetNode = nodes.find(node => String(node.id) === pendingNodeSearch.nodeId);
        while (targetNode?.parentId != null) {
            collapsedNodes.delete(String(targetNode.parentId));
            targetNode = nodes.find(node => String(node.id) === String(targetNode.parentId));
        }
        saveCollapsedNodes(projectId);
    }

    currentNodeArticles =
        nodeArticles;
    currentProjectNodeLabels =
        Array.isArray(nodeLabels) ? nodeLabels : [];
    currentProjectNodeLabelSettings =
        Array.isArray(nodeLabelData?.settings) ? nodeLabelData.settings : [];
    currentProjectNodeLabelHidden =
        Array.isArray(nodeLabelData?.hiddenLabelIds) ? nodeLabelData.hiddenLabelIds : [];
    const articleLabels = Array.isArray(articleLabelData)
        ? articleLabelData
        : Array.isArray(articleLabelData?.labels) ? articleLabelData.labels : [];
    currentProjectArticleLabels =
        Array.isArray(articleLabels) ? articleLabels : [];
    currentProjectArticleLabelSettings =
        Array.isArray(articleLabelData?.settings) ? articleLabelData.settings : [];
    currentProjectArticleLabelHidden =
        Array.isArray(articleLabelData?.hiddenLabelIds) ? articleLabelData.hiddenLabelIds : [];
    currentProjectLabelTemplates =
        Array.isArray(labelTemplates) ? labelTemplates : [];

    const nodeTotals =
        calculateNodeTotals(
            nodes,
            nodeArticles,
            currentArticles
        );

    const projectTotals =
        calculateProjectTotals(
            nodes,
            nodeArticles,
            currentArticles,
            currentProjectCustomer,
            project
        );

    const isDescriptionOpen =
        isProjectDescriptionOpen(
            projectId,
            project
        );

    view.innerHTML = `

        <div class="view-header project-view-header">

            <div class="project-view-heading">
                <span class="project-view-title"
                    title="${escapeHtml(project.name)}">${escapeHtml(project.name)}</span>
                <div class="project-view-links">
                    ${project.customerId ? `
                        <button id="back-to-project-customer" type="button">
                            ← ${i18n.t("project.backToCustomer")}
                        </button>
                    ` : ""}
                    <button
                        id="delete-project"
                        type="button"
                        title="${i18n.t("project.deleteProject")}"
                        aria-label="${i18n.t("project.deleteProject")}"
                    >
                        ${i18n.t("project.deleteProject")}
                    </button>
                    <div id="project-salesforce-links"></div>
                </div>
            </div>

            <div
                id="project-price-summary"
                class="project-price-summary"
            >

                ${renderProjectPriceSummary(projectTotals)}

            </div>

        </div>

        <div class="view-left"></div>

        <div
            id="project-content"
            class="view-content"
        >

            <div class="project-tabs" role="tablist"
                aria-label="${i18n.t("project.sections")}">
                ${renderProjectTab("data", i18n.t("project.tabData"), projectId)}
                ${renderProjectTab("structure", i18n.t("project.tabStructure"), projectId)}
                ${renderProjectTab("files", i18n.t("project.tabFiles"), projectId)}
                ${renderProjectTab("export", i18n.t("project.tabExport"), projectId)}
            </div>

            <section id="project-panel-data" class="project-tab-panel" role="tabpanel"
                aria-labelledby="project-tab-data" hidden>

            <div class="project-card">

                <div class="project-card-header">

                    <h2>
                        ${i18n.t("project.projectData")}
                    </h2>

                </div>

               <div class="project-form">

                    <div class="project-form-top">

                        <div class="project-form-row">

                            <label>
                                ${i18n.t("project.projectname")}:
                            </label>

                            <input
                                id="project-name"
                                value="${project.name ?? ""}"
                            >

                        </div>

                        <div class="project-form-row">

                            <label>
                                ${i18n.t("project.customer")}:
                            </label>

                                <div class="project-customer-selector">
                                    <select id="project-customer">

                                        <option
                                            value=""
                                            ${!project.customerId ? "selected" : ""}
                                        >
                                            ${i18n.t("project.selectCustomer")}
                                        </option>

                                        ${customers.map(customer => `
                                            <option
                                                value="${customer.id}"
                                                ${customer.id == project.customerId ? "selected" : ""}
                                            >
                                                ${customer.name}
                                            </option>
                                        `).join("")}

                                    </select>
                                    <button id="select-project-salesforce-case" type="button" class="project-salesforce-case-button">
                                        <span class="project-salesforce-icon">SF</span>
                                        <span>${i18n.t("project.selectSalesforceCase")}</span>
                                    </button>
                                </div>

                        </div>

                        <div class="project-form-row">

                            <label for="project-customer-process-number">
                                ${i18n.t("project.customerProcessNumber")}:
                            </label>

                            <input
                                id="project-customer-process-number"
                                value="${escapeAttribute(project.customerProcessNumber ?? "")}"
                            >

                        </div>

                        <div class="project-form-row">

                            <label>
                                ${i18n.t("project.projectDiscount")}:
                            </label>

                            <div class="project-discount-input-wrapper">
                                <input
                                    id="project-discount"
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="1"
                                    value="${project.projectDiscount ?? 0}"
                                >
                                <span>%</span>
                            </div>

                        </div>

                    </div>

                    <details
                        class="project-description-details"
                        ${isDescriptionOpen ? "open" : ""}
                    >

                        <summary>
                            ${i18n.t("project.description")}:
                        </summary>

                        <textarea
                            id="project-description"
                        >${project.description ?? ""}</textarea>

                    </details>

                </div>

            </div>

            </section>

            <section id="project-panel-structure" class="project-tab-panel" role="tabpanel"
                aria-labelledby="project-tab-structure">

            <div class="project-editor">

                <div class="project-structure-card">

                    <div class="project-structure-header">
                        <h2>
                            ${i18n.t("project.projectTree")}
                        </h2>

                        <div class="project-structure-header-actions">
                            <button
                                id="project-article-swap-toggle"
                                class="project-article-swap-toggle ${articleSwapMode ? "active" : ""}"
                                type="button"
                                aria-pressed="${articleSwapMode}"
                                title="${i18n.t(articleSwapMode ? "project.articleSwapModeActive" : "project.articleSwapMode")}"
                            >
                                ${i18n.t("project.articleSwapMode")}
                            </button>

                            <div
                                class="project-structure-price-toggle"
                                role="group"
                                aria-label="${i18n.t("project.structurePriceDisplay")}"
                            >
                                <button
                                    type="button"
                                    data-price-mode="list"
                                    class="${currentStructurePriceMode === "list" ? "active" : ""}"
                                    aria-pressed="${currentStructurePriceMode === "list"}"
                                >
                                    ${i18n.t("project.structureListPrices")}
                                </button>
                                <button
                                    type="button"
                                    data-price-mode="discounted"
                                    class="${currentStructurePriceMode === "discounted" ? "active" : ""}"
                                    aria-pressed="${currentStructurePriceMode === "discounted"}"
                                >
                                    ${i18n.t("project.structureDiscountedPrices")}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="project-root-actions">

                        <button
                            id="collapse-all-project-nodes"
                            class="project-root-action project-tree-control"
                            type="button"
                            title="${i18n.t("project.collapseAllNodes")}"
                            aria-label="${i18n.t("project.collapseAllNodes")}"
                        >
                            <span aria-hidden="true">−</span>
                            <span>${i18n.t("project.collapseAllNodes")}</span>
                        </button>

                        <button
                            id="expand-all-project-nodes"
                            class="project-root-action project-tree-control"
                            type="button"
                            title="${i18n.t("project.expandAllNodes")}"
                            aria-label="${i18n.t("project.expandAllNodes")}"
                        >
                            <span aria-hidden="true">+</span>
                            <span>${i18n.t("project.expandAllNodes")}</span>
                        </button>

                        <button
                            id="add-building"
                            class="project-root-action"
                            type="button"
                            title="${i18n.t("project.addBuilding")}"
                            aria-label="${i18n.t("project.addBuilding")}"
                        >
                            <span class="project-root-action-icon">
                                ${utils.icons.building}
                            </span>

                            <span>
                                ${i18n.t("project.addBuilding")}
                            </span>
                        </button>

                        <button
                            id="add-general-position"
                            class="project-root-action"
                            type="button"
                            title="${i18n.t("project.addGeneralPosition")}"
                            aria-label="${i18n.t("project.addGeneralPosition")}"
                        >
                            <span class="project-root-action-icon">
                                ${utils.icons.generalPosition}
                            </span>

                            <span>
                                ${i18n.t("project.addGeneralPosition")}
                            </span>
                        </button>

                    </div>

                    <div id="project-tree">

                        ${renderNodes(nodes, nodeArticles, currentArticles, nodeTotals, getEffectiveProjectNodeLabels(nodes), getEffectiveProjectArticleLabels(nodeArticles, nodes))}

                    </div>

                </div>

                <div
                    class="project-editor-resizer"
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="${i18n.t("project.resizeStructure")}"
                    title="${i18n.t("project.resizeStructure")}"
                    tabindex="0"
                ></div>

                <div
                    id="project-articles-card"
                    class="project-articles-card"
                >

                    <h2>
                        ${i18n.t("project.articles")}
                    </h2>

                    <div
                        id="project-article-favorites"
                    >

                        ${renderFavoriteArticles(currentArticles)}

                    </div>

                    <div class="project-article-search-controls">
                        <span class="project-article-search-title">
                            ${i18n.t("project.searchArticles")}
                        </span>
                        <input
                            id="project-article-search"
                            placeholder="${i18n.t("project.searchArticles")}..."
                        >
                        <label class="project-article-search-all">
                            <input
                                id="project-article-search-all"
                                type="checkbox"
                                ${Number(project.searchAllArticleData) === 0 ? "" : "checked"}
                            >
                            <span>${i18n.t("project.searchAllArticleData")}</span>
                        </label>
                    </div>

                    <div class="project-article-list-header" role="row">
                        <span>${i18n.t("articles.articleNumber")}</span>
                        <span aria-label="Icon"></span>
                        <span>${i18n.t("articles.name")} / ${i18n.t("articles.description")}</span>
                        <span>${i18n.t("articles.price")}</span>
                        <span>${i18n.t("articles.discountGroup")}</span>
                    </div>

                <div
                    id="project-article-list"
                >

                    ${renderArticleList(currentArticleCatalog)}

                </div>

                <div id="project-article-pagination" class="articles-pagination" aria-live="polite"></div>

                </div>

            </div>

            </section>

            <section id="project-panel-files" class="project-tab-panel" role="tabpanel"
                aria-labelledby="project-tab-files" hidden>
                <div class="project-files-card">
                    <div class="project-files-header">
                        <div>
                            <h2>${i18n.t("project.filesTitle")}</h2>
                            <p>${i18n.t("project.filesDescription")}</p>
                        </div>
                        <button id="project-files-select" type="button">
                            <span class="project-files-upload-icon">＋</span>
                            <span>${i18n.t("project.filesAdd")}</span>
                        </button>
                        <input id="project-files-input" type="file" multiple hidden>
                    </div>

                    <div id="project-files-dropzone" class="project-files-dropzone" role="button" tabindex="0">
                        <span class="project-files-dropzone-icon">⇧</span>
                        <strong>${i18n.t("project.filesDropTitle")}</strong>
                        <span>${i18n.t("project.filesDropHint")}</span>
                    </div>

                    <div id="project-files-status" class="project-files-status" aria-live="polite"></div>
                    <div id="project-files-list" class="project-files-list"></div>
                </div>
            </section>

            <section id="project-panel-export" class="project-tab-panel" role="tabpanel"
                aria-labelledby="project-tab-export" hidden>
                <div class="project-export-card">
                    <h2>${i18n.t("project.exportTitle")}</h2>
                    <p>${i18n.t("project.exportHint")}</p>
                    <div class="project-export-actions${project.salesforceOpportunityId
                        ? " project-export-actions-with-salesforce-load"
                        : ""}">
                        <button id="show-project-overview" type="button"
                            title="${i18n.t("project.showOverview")}">
                            <span class="project-overview-button-icon">${utils.icons.projects}</span>
                            <span>${i18n.t("project.showOverview")}</span>
                        </button>
                        <button id="export-project-excel" type="button"
                            title="${i18n.t("project.exportExcel")}">
                            <span class="export-project-icon">${utils.icons.excel}</span>
                            <span>${i18n.t("project.exportExcel")}</span>
                        </button>
                        <button id="export-project-file" type="button"
                            title="${i18n.t("project.exportProjectFile")}">
                            <span class="project-file-icon">JSON</span>
                            <span>${i18n.t("project.exportProjectFile")}</span>
                        </button>
                        <button id="export-project-tender" type="button"
                            title="${i18n.t("project.exportTender")}">
                            <span class="export-project-tender-icon">LV</span>
                            <span>${i18n.t("project.exportTender")}</span>
                        </button>
                        <button id="sync-project-salesforce" class="project-salesforce-action" type="button"
                            title="${i18n.t("project.salesforceSync")}">
                            <span class="project-salesforce-icon">SF</span>
                            <span>${i18n.t("project.salesforceSync")}</span>
                        </button>
                        ${project.salesforceOpportunityId ? `
                            <button id="load-project-salesforce" class="project-salesforce-action" type="button"
                                title="${i18n.t("project.salesforceLoad")}">
                                <span class="project-salesforce-icon">SF</span>
                                <span>${i18n.t("project.salesforceLoad")}</span>
                            </button>
                        ` : ""}
                    </div>
                </div>
            </section>

        </div>

        <div class="view-right"></div>
    `;

    registerProjectTabs(projectId);
    generateHandler(projectId);
    document.getElementById("back-to-project-customer")?.addEventListener(
        "click",
        () => router.navigate(`/customer/${project.customerId}`)
    );
    registerProjectOverview(projectId);
    registerProjectSalesforceCase(projectId);
    registerProjectCustomerProcessNumber(projectId);
    registerProjectFiles(projectId);
    registerProjectExport(projectId);
    registerProjectFileExport(projectId);
    registerProjectTenderExport(projectId);
    registerProjectSalesforceSync(projectId);
    registerProjectSalesforceLoad(projectId);
    registerProjectDelete(projectId, project);
    triggerPendingProjectAction(projectId);
    registerProjectDescriptionPersistence(projectId);
    registerProjectStructurePriceToggle(projectId);
    registerProjectArticleSwapMode();
    registerProjectEditorResizer(projectId);
    generateNodeHandler(projectId);
    registerProjectTreeControls(projectId);
    registerNodeButtons(projectId);
    registerArticleDragSources();
    registerArticleDropTargets(projectId);
    registerArticleSearch(projectId);
    registerArticleFavorites(currentArticleCatalog, projectId);
    renderArticleCatalogPagination(projectId);
    registerNodeArticleCatalogDropTarget(projectId);
    registerProjectArticleSwapDropTargets(projectId);
    registerNodeToggles(projectId);
    registerProjectNodeMenus(projectId);
    registerProjectNodeDragAndDrop(projectId);
    registerNodeArticleMenus(projectId);
    registerNodeArticleQuantityInputs(projectId);
    registerNodeArticleDragAndDrop(projectId);
    registerNodeArticleInfoCards();
    registerArticleListLayoutSync();
    syncArticleListHeight();

    loadAndRenderSalesforceProjectLinks(projectId, project);

    if (pendingNodeSearch) {
        sessionStorage.removeItem("projectbuilder.pendingNodeSearch");
        const target = document.querySelector(`.project-node[data-id="${CSS.escape(pendingNodeSearch.nodeId)}"]`);
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
        target?.classList.add("project-node-search-target");
        setTimeout(() => target?.classList.remove("project-node-search-target"), 2400);
    }
}

function getProjectFileKind(file) {
    const mimeType = String(file.mimeType || "").toLowerCase();
    const fileName = String(file.name || "").toLowerCase();

    if (mimeType.startsWith("image/") && mimeType !== "image/svg+xml") return "image";
    if (mimeType === "application/pdf" || fileName.endsWith(".pdf")) return "pdf";
    if (mimeType.startsWith("video/")) return "video";
    if (mimeType.startsWith("audio/")) return "audio";
    if (mimeType === "text/plain" || mimeType === "text/csv") return "text";
    if (/\.(xlsx?|ods)$/i.test(fileName)) return "spreadsheet";
    if (/\.(docx?|odt)$/i.test(fileName)) return "word";
    if (/\.(pptx?|odp)$/i.test(fileName)) return "presentation";
    return "file";
}

function getProjectFileUrl(projectId, file, download = false) {
    const suffix = download ? "?download=1" : "";
    return `/api/projects/${encodeURIComponent(projectId)}/files/${encodeURIComponent(file.id)}/content${suffix}`;
}

function getProjectFileTypeLabel(kind) {
    return i18n.t({
        image: "project.filesTypeImage",
        pdf: "project.filesTypePdf",
        video: "project.filesTypeVideo",
        audio: "project.filesTypeAudio",
        text: "project.filesTypeText",
        spreadsheet: "project.filesTypeSpreadsheet",
        word: "project.filesTypeWord",
        presentation: "project.filesTypePresentation",
        file: "project.filesTypeFile"
    }[kind] || "project.filesTypeFile");
}

function getProjectFilePreview(projectId, file, kind) {
    const url = getProjectFileUrl(projectId, file);
    const safeName = escapeHtml(file.name);

    if (kind === "image") {
        return `<img src="${url}" alt="${safeName}" loading="lazy">`;
    }

    if (kind === "pdf" || kind === "text") {
        return `<iframe src="${url}" title="${safeName}" loading="lazy"></iframe>`;
    }

    if (kind === "video") {
        return `<video controls preload="metadata"><source src="${url}"></video>`;
    }

    if (kind === "audio") {
        return `<audio controls preload="metadata" src="${url}"></audio>`;
    }

    const extension = String(file.name || "")
        .split(".")
        .pop()
        .toUpperCase();
    const tileLabel = extension && extension !== String(file.name || "").toUpperCase()
        ? extension.slice(0, 7)
        : getProjectFileTypeLabel(kind);
    return `<span class="project-file-preview-tile">${escapeHtml(tileLabel)}</span>`;
}

function formatProjectFileSize(size) {
    const bytes = Number(size) || 0;
    if (bytes < 1024) return `${bytes} B`;
    const units = ["KB", "MB", "GB"];
    let value = bytes;
    let unitIndex = -1;
    while (value >= 1024 && unitIndex < units.length - 1) {
        value /= 1024;
        unitIndex += 1;
    }
    return `${value.toLocaleString(i18n.getCurrentLanguage(), {
        maximumFractionDigits: value >= 100 ? 0 : 1
    })} ${units[unitIndex]}`;
}

function formatProjectFileDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat(i18n.getCurrentLanguage(), {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(date);
}

function renderProjectFiles(projectId, files) {
    const list = document.getElementById("project-files-list");
    if (!list) return;

    if (!files.length) {
        list.innerHTML = `<div class="project-files-empty">${i18n.t("project.filesEmpty")}</div>`;
        return;
    }

    list.innerHTML = files.map(file => {
        const kind = getProjectFileKind(file);
        return `
            <article class="project-file-card" data-file-id="${file.id}">
                <div class="project-file-preview project-file-preview-${kind}">
                    ${getProjectFilePreview(projectId, file, kind)}
                </div>
                <div class="project-file-body">
                    <strong class="project-file-name" title="${escapeHtml(file.name)}">
                        ${escapeHtml(file.name)}
                    </strong>
                    <span class="project-file-meta">
                        ${escapeHtml(getProjectFileTypeLabel(kind))} · ${formatProjectFileSize(file.size)}
                    </span>
                    <span class="project-file-date">${escapeHtml(formatProjectFileDate(file.createdAt))}</span>
                    <div class="project-file-actions">
                        <button type="button" data-file-action="open">${i18n.t("project.filesOpen")}</button>
                        <a href="${getProjectFileUrl(projectId, file, true)}" download>${i18n.t("project.filesDownload")}</a>
                        <button type="button" data-file-action="rename">${i18n.t("project.filesRename")}</button>
                        <button type="button" class="project-file-delete" data-file-action="delete">${i18n.t("project.filesDelete")}</button>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

function setProjectFilesStatus(message, isError = false) {
    const status = document.getElementById("project-files-status");
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", isError);
}

function registerProjectFiles(projectId) {
    const input = document.getElementById("project-files-input");
    const selectButton = document.getElementById("project-files-select");
    const dropzone = document.getElementById("project-files-dropzone");
    const list = document.getElementById("project-files-list");
    if (!input || !selectButton || !dropzone || !list) return;

    let files = [];
    let maxFileSize = 100 * 1024 * 1024;

    const loadFiles = async () => {
        try {
            const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}/files`);
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || i18n.t("project.filesLoadFailed"));
            files = Array.isArray(result.files) ? result.files : [];
            maxFileSize = Number(result.maxFileSize) || maxFileSize;
            renderProjectFiles(projectId, files);
        } catch (error) {
            setProjectFilesStatus(error.message, true);
        }
    };

    const uploadFiles = async selectedFiles => {
        const uploadErrors = [];
        const fileList = Array.from(selectedFiles || []);
        if (!fileList.length) return;

        selectButton.disabled = true;
        dropzone.classList.add("is-uploading");
        setProjectFilesStatus(i18n.t("project.filesUploading"));

        for (const file of fileList) {
            if (file.size > maxFileSize) {
                uploadErrors.push(`${file.name}: ${i18n.t("project.filesTooLarge")}`);
                continue;
            }

            const formData = new FormData();
            formData.append("file", file);
            try {
                const response = await fetch(
                    `/api/projects/${encodeURIComponent(projectId)}/files`,
                    { method: "POST", body: formData }
                );
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || i18n.t("project.filesUploadFailed"));
            } catch (error) {
                uploadErrors.push(`${file.name}: ${error.message}`);
            }
        }

        input.value = "";
        selectButton.disabled = false;
        dropzone.classList.remove("is-uploading");
        await loadFiles();
        setProjectFilesStatus(
            uploadErrors.length
                ? uploadErrors.join(" · ")
                : i18n.t("project.filesUploadComplete"),
            uploadErrors.length > 0
        );
    };

    selectButton.addEventListener("click", () => input.click());
    input.addEventListener("change", () => uploadFiles(input.files));
    dropzone.addEventListener("click", event => {
        if (event.target.closest("button, a")) return;
        input.click();
    });
    dropzone.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        input.click();
    });
    ["dragenter", "dragover"].forEach(eventName => {
        dropzone.addEventListener(eventName, event => {
            event.preventDefault();
            dropzone.classList.add("is-dragging");
        });
    });
    ["dragleave", "drop"].forEach(eventName => {
        dropzone.addEventListener(eventName, event => {
            event.preventDefault();
            dropzone.classList.remove("is-dragging");
        });
    });
    dropzone.addEventListener("drop", event => uploadFiles(event.dataTransfer.files));

    list.addEventListener("click", async event => {
        const actionElement = event.target.closest("[data-file-action]");
        if (!actionElement) return;
        const file = files.find(item => String(item.id) === String(
            actionElement.closest("[data-file-id]")?.dataset.fileId
        ));
        if (!file) return;

        if (actionElement.dataset.fileAction === "open") {
            event.preventDefault();
            event.stopPropagation();
            window.open(getProjectFileUrl(projectId, file), "_blank", "noopener,noreferrer");
            return;
        }

        if (actionElement.dataset.fileAction === "rename") {
            const name = await openProjectModal({
                title: i18n.t("project.filesRenameTitle"),
                label: i18n.t("project.filesName"),
                value: file.name
            });
            if (name === null || !name.trim() || name.trim() === file.name) return;
            const response = await fetch(
                `/api/projects/${encodeURIComponent(projectId)}/files/${encodeURIComponent(file.id)}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: name.trim() })
                }
            );
            const result = await response.json();
            if (!response.ok) {
                await showAlert(result.error || i18n.t("project.filesRenameFailed"));
                return;
            }
            await loadFiles();
            return;
        }

        if (actionElement.dataset.fileAction === "delete") {
            const confirmed = await showConfirm(i18n.t("project.filesDeleteConfirm"), {
                title: i18n.t("project.filesDeleteTitle"),
                confirmText: i18n.t("project.filesDelete")
            });
            if (!confirmed) return;
            const response = await fetch(
                `/api/projects/${encodeURIComponent(projectId)}/files/${encodeURIComponent(file.id)}`,
                { method: "DELETE" }
            );
            const result = await response.json();
            if (!response.ok) {
                await showAlert(result.error || i18n.t("project.filesDeleteFailed"));
                return;
            }
            await loadFiles();
        }
    });

    loadFiles();
}

function triggerPendingProjectAction(projectId) {
    const actionKey = `projectBuilder.projectAction.${projectId}`;
    const action = sessionStorage.getItem(actionKey);
    if (!action) return;
    sessionStorage.removeItem(actionKey);

    const buttonId = {
        "salesforce-sync": "sync-project-salesforce",
        "salesforce-load": "load-project-salesforce"
    }[action];
    if (!buttonId || !document.getElementById(buttonId)) return;

    requestAnimationFrame(() => document.getElementById(buttonId)?.click());
}

function showSalesforceProgress(
    operation
) {

    activeSalesforceProgress?.close();

    const isLoad =
        operation === "load";
    const overlay =
        document.createElement(
            "div"
        );

    overlay.className =
        "salesforce-progress-overlay";
    overlay.setAttribute(
        "role",
        "dialog"
    );
    overlay.setAttribute(
        "aria-modal",
        "true"
    );
    overlay.setAttribute(
        "aria-labelledby",
        "salesforce-progress-title"
    );
    overlay.innerHTML = `
        <section class="salesforce-progress-card">
            <div class="salesforce-progress-logo-wrap">
                <img
                    class="salesforce-progress-logo"
                    src="/icons/janitza-logo.svg"
                    alt="Janitza"
                >
            </div>
            <h2 id="salesforce-progress-title">
                ${isLoad
                    ? i18n.t("project.salesforceProgressLoad")
                    : i18n.t("project.salesforceProgressSync")}
            </h2>
            <p class="salesforce-progress-message">
                ${i18n.t("project.salesforceProgressWait")}
            </p>
            <div
                class="salesforce-progress-bar"
                role="progressbar"
                aria-label="Salesforce-Fortschritt"
                aria-valuemin="0"
                aria-valuemax="100"
            >
                <span class="salesforce-progress-bar-fill"></span>
            </div>
            <div class="salesforce-progress-percent">…</div>
            <div class="salesforce-progress-running-gag" aria-live="polite"></div>
        </section>
    `;

    document.body.appendChild(
        overlay
    );

    const progressBar =
        overlay.querySelector(
            ".salesforce-progress-bar"
        );
    const progressFill =
        overlay.querySelector(
            ".salesforce-progress-bar-fill"
        );
    const percent =
        overlay.querySelector(
            ".salesforce-progress-percent"
        );
    const runningGag =
        overlay.querySelector(
            ".salesforce-progress-running-gag"
        );
    const runningMessages = [
        i18n.t("project.salesforceSpinnerComingSoon"),
        i18n.t("project.salesforceSpinnerWeLoveUmg")
    ];
    let messageIndex = 0;

    runningGag.textContent =
        runningMessages[messageIndex];

    const runningTimer =
        window.setInterval(
            () => {
                messageIndex =
                    (messageIndex + 1)
                    %
                    runningMessages.length;
                runningGag.textContent =
                    runningMessages[messageIndex];
            },
            6000
        );

    const progress = {
        complete() {
            window.clearInterval(
                runningTimer
            );
            progressBar.classList.remove(
                "is-indeterminate"
            );
            progressFill.style.width =
                "100%";
            progressBar.setAttribute(
                "aria-valuenow",
                "100"
            );
            percent.textContent =
                i18n.t(
                    "project.salesforceProgressComplete"
                );
            runningGag.textContent =
                i18n.t(
                    "project.salesforceProgressComplete"
                );
            overlay.classList.add(
                "is-complete"
            );
        },
        close() {
            window.clearInterval(
                runningTimer
            );
            overlay.remove();
            if (
                activeSalesforceProgress === progress
            ) {
                activeSalesforceProgress =
                    null;
            }
        }
    };

    progressBar.classList.add(
        "is-indeterminate"
    );
    activeSalesforceProgress =
        progress;

    return progress;

}

async function finishSalesforceProgress(
    progress
) {

    if (!progress) {

        return;

    }

    progress.complete();
    await new Promise(resolve =>
        window.setTimeout(
            resolve,
            450
        )
    );
    progress.close();

}

function registerProjectSalesforceLoad(projectId) {
    const button = document.getElementById("load-project-salesforce");
    if (!button) return;

    button.addEventListener("click", async () => {
        const confirmed = await showConfirm(i18n.t("project.salesforceLoadConfirm"), {
            title: i18n.t("project.salesforceLoad"),
            confirmText: i18n.t("project.salesforceLoadStart")
        });
        if (!confirmed) return;

        clearTimeout(saveTimeout);
        button.disabled = true;
        const originalContent = button.innerHTML;
        button.textContent = i18n.t("project.salesforceLoadRunning");
        const progress =
            showSalesforceProgress("load");
        try {
            const response = await fetch(`/api/projects/${projectId}/import/salesforce`, {
                method: "POST"
            });
            const result = await response.json();
            if (!response.ok || !result.ok) {
                throw new Error(result.error || i18n.t("project.salesforceLoadFailed"));
            }
            await finishSalesforceProgress(
                progress
            );
            await renderView(projectId);
            await showAlert(i18n.t("project.salesforceLoadSuccess"), {
                title: i18n.t("project.salesforceLoad")
            });
        } catch (error) {
            progress.close();
            button.disabled = false;
            button.innerHTML = originalContent;
            if (await offerSalesforceConnection(error)) return button.click();
            await showAlert(error.message, { title: i18n.t("project.salesforceLoadFailed") });
        }
    });
}

async function loadAndRenderSalesforceProjectLinks(projectId, project) {
    if (!project.salesforceOpportunityId && !project.salesforceQuoteId) return;

    const links = await loadSalesforceProjectLinks(projectId, true);
    const container = document.getElementById("project-salesforce-links");
    if (!container || String(currentProject?.id) !== String(projectId)) return;

    container.innerHTML = links.opportunity || links.quote ? `
        <div class="project-salesforce-links">
            ${links.opportunity ? `
                <a href="${escapeHtml(links.opportunity.url)}"
                    target="_blank" rel="noopener noreferrer">
                    ${i18n.t("salesforce.openOpportunity")}
                </a>
            ` : ""}
            ${links.quote ? `
                <a href="${escapeHtml(links.quote.url)}"
                    target="_blank" rel="noopener noreferrer">
                    ${i18n.t("salesforce.openQuote")}${links.quote.quoteNumber
                        ? ` (${escapeHtml(links.quote.quoteNumber)})`
                        : ""}
                </a>
            ` : ""}
        </div>
    ` : "";
}

function registerProjectSalesforceSync(projectId) {
    const button = document.getElementById("sync-project-salesforce");
    if (!button) return;

    button.addEventListener("click", async () => {
        clearTimeout(saveTimeout);
        await saveProject(projectId);
        let quoteOptions;
        try {
            const optionsResponse = await fetch(`/api/salesforce/projects/${projectId}/quote-options`);
            quoteOptions = await optionsResponse.json();
            if (!optionsResponse.ok) throw new Error(quoteOptions.error || i18n.t("project.salesforceSyncFailed"));
        } catch (error) {
            if (await offerSalesforceConnection(error)) {
                button.disabled = false;
                return button.click();
            }
            await showAlert(error.message, { title: i18n.t("project.salesforceSyncFailed") });
            return;
        }
        const contactExists = quoteOptions.contacts.some(item => item.id === quoteOptions.saved.contactId);
        const deliveryExists = quoteOptions.deliveryTimes.some(item => item.value === quoteOptions.saved.deliveryTime);
        const accountCountry = String(quoteOptions.accountCountry ?? "").trim().toLowerCase();
        const accountCountryCode = String(quoteOptions.accountCountryCode ?? "").trim().toUpperCase();
        const isGermanAccount = accountCountryCode
            ? accountCountryCode === "DE"
            : ["de", "deu", "deutschland", "germany", "alemania"].includes(accountCountry);
        const hasAccountCountry = Boolean(accountCountryCode || accountCountry);
        const quoteSettings = [
            ...(quoteOptions.saved.showDiscount ? ["show_discount"] : []),
            ...(quoteOptions.saved.showAdditionalDiscount ? ["show_additional_discount"] : []),
            ...((quoteOptions.saved.exportQuote ?? (!isGermanAccount && hasAccountCountry))
                && quoteOptions.exportQuoteField ? ["export_quote"] : [])
        ];
        const selection = await showSelectForm(i18n.t("project.salesforceSyncSettingsHint"), {
            title: i18n.t("project.salesforceSync"),
            confirmText: i18n.t("project.salesforceSyncStart"),
            fields: [
                ...(quoteOptions.contactField ? [{
                    name: "contactId", label: i18n.t("project.salesforceContact"), required: false,
                    value: contactExists ? quoteOptions.saved.contactId : "",
                    options: [{ value: "", label: i18n.t("project.salesforceNoSelection") }, ...quoteOptions.contacts.map(contact => ({
                        value: contact.id, label: contact.email ? `${contact.name} (${contact.email})` : contact.name
                    }))]
                }] : []),
                {
                    name: "deliveryTime", label: i18n.t("project.salesforceDeliveryTime"), required: false,
                    value: deliveryExists ? quoteOptions.saved.deliveryTime : "",
                    options: quoteOptions.deliveryField && quoteOptions.deliveryTimes.length
                        ? [{ value: "", label: i18n.t("project.salesforceNoSelection") }, ...quoteOptions.deliveryTimes]
                        : [{ value: "", label: i18n.t("project.salesforceNoDeliveryTimes") }]
                },
                { name: "articleMode", label: i18n.t("project.salesforceArticleMode"), value: quoteOptions.saved.articleMode, options: [
                    ["commercial_total", "project.salesforceModeTotal"], ["commercial_building", "project.salesforceModeBuilding"],
                    ["commercial_panel", "project.salesforceModePanel"], ["commercial_field", "project.salesforceModeField"],
                    ["commercial_meter", "project.salesforceModeMeter"], ["projected", "project.salesforceModeProjected"]
                ].map(([value, key]) => ({ value, label: i18n.t(key) })) },
                { name: "syncScope", label: i18n.t("project.salesforceSyncScope"), value: quoteOptions.saved.syncScope, options: [
                    { value: "opportunity_quote", label: i18n.t("project.salesforceScopeBoth") },
                    { value: "opportunity", label: i18n.t("project.salesforceScopeOpportunity") }
                ] },
                { type: "checkboxes", name: "quoteSettings", label: i18n.t("project.salesforceQuoteSettings"),
                    value: quoteSettings, visibleWhen: { name: "syncScope", value: "opportunity_quote" }, options: [
                        { value: "show_discount", label: i18n.t("project.salesforceShowDiscount") },
                        { value: "show_additional_discount", label: i18n.t("project.salesforceShowAdditionalDiscount") },
                        ...(quoteOptions.exportQuoteField ? [{
                            value: "export_quote",
                            label: quoteOptions.exportQuoteWritable
                                ? i18n.t("project.salesforceExportQuote")
                                : i18n.t("project.salesforceExportQuoteAutomatic"),
                            disabled: !quoteOptions.exportQuoteWritable
                        }] : [])
                    ] },
                ...(quoteOptions.taxField ? [{
                    name: "taxCode",
                    label: i18n.t("project.salesforceTaxCode"),
                    description: i18n.t("project.salesforceTaxCodeHint"),
                    value: quoteOptions.saved.taxCode,
                    visibleWhen: { name: "syncScope", value: "opportunity_quote" },
                    options: quoteOptions.taxOptions.map(item => ({
                        value: item.value,
                        label: `${item.value} – ${item.label}`
                    }))
                }] : []),
                ...(quoteOptions.projectFiles?.length ? [{
                    type: "checkboxes",
                    name: "projectFileIds",
                    label: i18n.t("project.salesforceProjectFiles"),
                    value: quoteOptions.saved.projectFileIds,
                    options: quoteOptions.projectFiles.map(file => ({
                        value: String(file.id),
                        label: `${file.name} (${formatProjectFileSize(file.size)})`
                    }))
                }] : []),
                { type: "checkboxes", name: "documents", label: i18n.t("project.salesforceDocuments"),
                    value: [...quoteOptions.saved.documents, ...(quoteOptions.saved.uploadProjectFile ? ["project"] : [])], options: [
                    { value: "overview", label: i18n.t("project.salesforceDocumentOverview") },
                    { value: "excel", label: i18n.t("project.salesforceDocumentExcel") },
                    { value: "word", label: i18n.t("project.salesforceDocumentWord") },
                    { value: "gaeb", label: i18n.t("project.salesforceDocumentGaeb") },
                    { value: "project", label: i18n.t("project.salesforceDocumentProjectFile") }
                ] }
            ],
            validate: values => values.syncScope === "opportunity_quote" && quoteOptions.contactField && !values.contactId
                ? i18n.t("project.salesforceContactRequired")
                : values.syncScope === "opportunity_quote" && (!quoteOptions.deliveryField || !quoteOptions.deliveryTimes.length)
                    ? i18n.t("project.salesforceNoDeliveryTimes")
                : values.syncScope === "opportunity_quote" && quoteOptions.deliveryField && !values.deliveryTime
                    ? i18n.t("project.salesforceDeliveryRequired") : ""
        });
        if (!selection) return;

        button.disabled = true;
        const originalText = button.innerHTML;
        button.textContent = i18n.t("project.salesforceSyncRunning");
        const progress =
            showSalesforceProgress("sync");
        try {
            const response = await fetch(
                `/api/salesforce/projects/${projectId}/opportunity-quote`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        language: i18n.getCurrentLanguage(),
                        ...selection
                    })
                }
            );
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || i18n.t("project.salesforceSyncFailed"));
            await finishSalesforceProgress(
                progress
            );
            const documentWarning = result.errors?.length
                ? `\n\n${i18n.t("project.salesforceDocumentErrors")} ${result.errors.map(item => `${item.type}: ${item.error}`).join("; ")}`
                : "";
            const updatedLinks = await loadSalesforceProjectLinks(projectId, true);
            const selectedUrl = await showChoice(
                i18n.t(result.quoteSynced ? "project.salesforceSyncSuccess" : "project.salesforceOpportunitySyncSuccess")
                    .replace("{positions}", result.positionCount)
                    .replace("{pricebook}", result.pricebookName)
                    + documentWarning,
                {
                    title: i18n.t("project.salesforceSync"),
                    choiceLayout: "list",
                    choices: [
                        updatedLinks.opportunity ? {
                            label: `${i18n.t("salesforce.opportunity")}: ${result.opportunityName || updatedLinks.opportunity.name}`,
                            value: updatedLinks.opportunity.url
                        } : null,
                        result.quoteSynced && updatedLinks.quote ? {
                            label: `${i18n.t("salesforce.quote")}: ${formatSalesforceQuoteLabel(
                                result.quoteName || updatedLinks.quote.name,
                                result.quoteNumber || updatedLinks.quote.quoteNumber
                            )}`,
                            value: updatedLinks.quote.url
                        } : null
                    ].filter(Boolean)
                }
            );
            if (selectedUrl) window.open(selectedUrl, "_blank", "noopener,noreferrer");
            await renderView(projectId);
        } catch (error) {
            progress.close();
            if (await offerSalesforceConnection(error)) {
                button.disabled = false;
                button.innerHTML = originalText;
                return button.click();
            }
            await showAlert(error.message, { title: i18n.t("project.salesforceSyncFailed") });
            button.disabled = false;
            button.innerHTML = originalText;
        }
    });
}

function getPendingNodeSearch(projectId) {
    try {
        const pending = JSON.parse(sessionStorage.getItem("projectbuilder.pendingNodeSearch") || "null");
        return String(pending?.projectId) === String(projectId)
            ? { ...pending, nodeId: String(pending.nodeId) }
            : null;
    } catch {
        sessionStorage.removeItem("projectbuilder.pendingNodeSearch");
        return null;
    }
}

async function refreshProjectTree(
    projectId
) {

    await waitForPendingNodeArticleQuantities();

    const [nodesResponse, nodeArticlesResponse, nodeLabelsResponse, articleLabelsResponse] =
        await Promise.all([
            fetch(`/api/projectNodes/${projectId}`),
            fetch("/api/projectNodeArticles"),
            fetch(`/api/projectNodeLabels?projectId=${encodeURIComponent(projectId)}`),
            fetch(`/api/projectArticleLabels?projectId=${encodeURIComponent(projectId)}`)
        ]);

    currentNodes = await nodesResponse.json();
    currentNodeArticles = await nodeArticlesResponse.json();
    const nodeLabelData = await nodeLabelsResponse.json();
    const nodeLabels = Array.isArray(nodeLabelData)
        ? nodeLabelData
        : Array.isArray(nodeLabelData?.labels) ? nodeLabelData.labels : [];
    currentProjectNodeLabels = nodeLabels;
    currentProjectNodeLabelSettings =
        Array.isArray(nodeLabelData?.settings) ? nodeLabelData.settings : [];
    currentProjectNodeLabelHidden =
        Array.isArray(nodeLabelData?.hiddenLabelIds) ? nodeLabelData.hiddenLabelIds : [];
    const articleLabelData = await articleLabelsResponse.json();
    const articleLabels = Array.isArray(articleLabelData)
        ? articleLabelData
        : Array.isArray(articleLabelData?.labels) ? articleLabelData.labels : [];
    currentProjectArticleLabels = Array.isArray(articleLabels) ? articleLabels : [];
    currentProjectArticleLabelSettings =
        Array.isArray(articleLabelData?.settings) ? articleLabelData.settings : [];
    currentProjectArticleLabelHidden =
        Array.isArray(articleLabelData?.hiddenLabelIds) ? articleLabelData.hiddenLabelIds : [];

    currentProjectCustomer =
        await loadSelectedProjectCustomer();

    const nodeTotals =
        calculateNodeTotals(
            currentNodes,
            currentNodeArticles,
            currentArticles
        );

    const projectTree =
        document.getElementById(
            "project-tree"
        );

    if (!projectTree) {

        return;

    }

    projectTree.innerHTML =
        renderNodes(
            currentNodes,
            currentNodeArticles,
            currentArticles,
            nodeTotals,
            getEffectiveProjectNodeLabels(currentNodes),
            getEffectiveProjectArticleLabels(currentNodeArticles, currentNodes)
        );

    registerNodeButtons(
        projectId
    );

    registerArticleDropTargets(projectId);

    registerNodeToggles(
        projectId
    );

    registerProjectNodeMenus(
        projectId
    );

    registerProjectNodeDragAndDrop(
        projectId
    );

    registerNodeArticleMenus(
        projectId
    );

    registerNodeArticleQuantityInputs(
        projectId
    );

    registerNodeArticleDragAndDrop(
        projectId
    );

    updateProjectPriceSummary();

    syncArticleListHeight();

}

async function loadProjectCustomer(
    customerId
) {

    if (!customerId) {

        return null;

    }

    const response =
        await fetch(
            `/api/customers/${customerId}`
        );

    return await response.json();

}

async function loadSelectedProjectCustomer() {

    const customerSelect =
        document.getElementById(
            "project-customer"
        );

    return await loadProjectCustomer(
        customerSelect?.value
    );

}

function registerProjectSalesforceCase(projectId) {
    const button = document.getElementById("select-project-salesforce-case");
    if (!button) return;

    button.addEventListener("click", () => {
        openSalesforceCaseDialog({
            initialFilters: {
                customerProcessNumber: document.getElementById(
                    "project-customer-process-number"
                )?.value ?? ""
            },
            autoSearch: Boolean(document.getElementById(
                "project-customer-process-number"
            )?.value.trim()),
            onSelect: selected => selectProjectSalesforceCase(projectId, selected)
        });
    });
}

function getProjectCustomerDisplayName() {
    const selectedOption = document.getElementById("project-customer")?.selectedOptions?.[0];
    return currentProjectCustomer?.name
        || selectedOption?.textContent?.trim()
        || i18n.t("project.selectCustomer");
}

function projectCaseChangesCustomer(selected) {
    if (!currentProject?.customerId) return false;
    const currentSalesforceId = String(currentProjectCustomer?.salesforceId ?? "").trim();
    const selectedSalesforceId = String(selected.salesforceId ?? "").trim();
    if (currentSalesforceId && selectedSalesforceId) {
        return currentSalesforceId !== selectedSalesforceId;
    }
    return true;
}

async function confirmProjectCaseCustomer(selected) {
    if (!projectCaseChangesCustomer(selected)) return true;
    const currentName = getProjectCustomerDisplayName();
    const targetName = String(selected.name || selected.customerName || "").trim();
    return await showConfirm(
        i18n.t("salesforce.customerChangeConfirm")
            .replace("{current}", currentName)
            .replace("{target}", targetName),
        {
            title: i18n.t("salesforce.customerChangeConfirmTitle"),
            confirmText: i18n.t("salesforce.changeCustomer")
        }
    );
}

async function selectProjectSalesforceCase(projectId, selected, options = {}) {
    const button = document.getElementById("select-project-salesforce-case");
    if (button) button.disabled = true;
    const processInput = document.getElementById("project-customer-process-number");
    const previousProcessNumber = String(
        options.previousProcessNumber ?? currentProject?.customerProcessNumber ?? ""
    ).trim();
    const restoreProcessNumber = options.restoreProcessNumber === true;

    try {
        const confirmed = await confirmProjectCaseCustomer(selected);
        if (!confirmed) {
            if (restoreProcessNumber && processInput) processInput.value = previousProcessNumber;
            return false;
        }
        const result = await withSalesforceConnectionRetry(async () => {
            const response = await fetch(
                `/api/salesforce/cases/${encodeURIComponent(selected.salesforceCaseId)}/select`,
                { method: "POST" }
            );
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || i18n.t("salesforce.caseSelectionFailed"));
            }
            return data;
        });
        const customerSelect = document.getElementById("project-customer");
        if (customerSelect && result.customerId) {
            let option = [...customerSelect.options].find(
                item => String(item.value) === String(result.customerId)
            );
            if (!option) {
                option = new Option(
                    result.customer?.name || selected.name,
                    result.customerId
                );
                customerSelect.add(option);
            }
            customerSelect.value = String(result.customerId);
        }
        const processInput = document.getElementById("project-customer-process-number");
        if (processInput) processInput.value = selected.customerProcessNumber || "";
        currentProject = {
            ...(currentProject ?? {}),
            customerId: result.customerId,
            customerProcessNumber: selected.customerProcessNumber || "",
            salesforceCaseId: selected.salesforceCaseId
        };
        await saveProject(projectId, getProjectFormData());
        currentProjectCustomer = await loadProjectCustomer(result.customerId);
        updateProjectStructurePrices();
        await showAlert(i18n.t("salesforce.caseSelected"));
        return true;
    } catch (error) {
        if (restoreProcessNumber && processInput) processInput.value = previousProcessNumber;
        await showAlert(error.message || i18n.t("salesforce.caseSelectionFailed"));
        return false;
    } finally {
        if (button) button.disabled = false;
    }
}

function registerProjectCustomerProcessNumber(projectId) {
    const input = document.getElementById("project-customer-process-number");
    if (!input) return;

    input.addEventListener("change", async () => {
        const previousProcessNumber = String(
            currentProject?.customerProcessNumber ?? ""
        ).trim();
        const nextProcessNumber = String(input.value ?? "").trim();
        input.value = nextProcessNumber;
        if (nextProcessNumber === previousProcessNumber) return;

        clearTimeout(saveTimeout);
        const caseButton = document.getElementById("select-project-salesforce-case");
        input.disabled = true;
        if (caseButton) caseButton.disabled = true;

        try {
            if (!nextProcessNumber) {
                currentProject = {
                    ...(currentProject ?? {}),
                    customerProcessNumber: "",
                    salesforceCaseId: null
                };
                await saveProject(projectId);
                return;
            }

            const result = await withSalesforceConnectionRetry(async () => {
                const response = await fetch(
                    `/api/salesforce/cases/by-number/${encodeURIComponent(nextProcessNumber)}`
                );
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(
                        data.error || i18n.t("salesforce.caseNumberNotFound")
                    );
                }
                return data;
            });
            await selectProjectSalesforceCase(projectId, result.customer, {
                previousProcessNumber,
                restoreProcessNumber: true
            });
        } catch (error) {
            input.value = previousProcessNumber;
            await showAlert(error.message || i18n.t("salesforce.caseSelectionFailed"));
        } finally {
            input.disabled = false;
            if (caseButton) caseButton.disabled = false;
        }
    });
}

function registerArticleListLayoutSync() {

    // CSS now keeps the editor panels sized and scrollable.

}

function syncArticleListHeight() {

    // Kept for existing render/drop call sites; layout is CSS-driven.

}

function renderArticleInfoButton() {
    const label = escapeAttribute(i18n.t("project.openArticleInfo"));
    return `
        <button
            class="article-info-button"
            type="button"
            title="${label}"
            aria-label="${label}"
            aria-expanded="false"
        ><svg class="article-info-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="10" fill="currentColor"></circle>
            <circle cx="12" cy="7.5" r="1.35" fill="#fff"></circle>
            <path d="M10.7 10.5h2.6v7h-2.6z" fill="#fff"></path>
        </svg></button>
    `;
}

function renderArticleList(
    articles
) {

    const favoriteArticleNumbers =
        getFavoriteArticleNumbers();

    return articles.map(article => `

        <div
            class="project-article"
            data-article-number="${article.articleNumber}"
            draggable="true"
        >

            <div class="project-article-number">

                <span>
                    ${article.articleNumber}
                    ${renderSalesStatusWarning(article)}
                </span>
                ${renderArticleInfoButton()}

            </div>

            <div class="project-article-name">

                ${article.manufacturerType ?? ""}

            </div>

            <div class="project-article-price">

                ${article.listPrice ?? ""} €

            </div>

            <div class="project-article-pg">

                ${article.discountGroup ?? ""}

            </div>

            <div class="project-article-icon">
                <button
                    class="article-favorite-toggle ${favoriteArticleNumbers.has(String(article.articleNumber)) ? "active" : ""}"
                    type="button"
                    title="${i18n.t("project.favorite")}"
                    aria-label="${i18n.t("project.toggleFavorite")}"
                    aria-pressed="${favoriteArticleNumbers.has(String(article.articleNumber)) ? "true" : "false"}"
                    data-article-number="${article.articleNumber}"
                >
                    ${favoriteArticleNumbers.has(String(article.articleNumber)) ? "★" : "☆"}
                </button>

                <img
                    class="${article.productImageUrl ? "article-product-image" : ""}"
                    src="${getArticleIcon(article)}"
                    alt=""
                    loading="lazy"
                    decoding="async"
                >
            </div>

            <div class="project-article-description">

                ${article.description ?? ""}

            </div>

        </div>

    `).join("");

}

function renderFavoriteArticles(
    articles
) {

    const favoriteArticleNumbers =
        getFavoriteArticleNumberList();

    const favoriteArticles =
        favoriteArticleNumbers
            .map(articleNumber =>
                articles.find(article =>
                    String(article.articleNumber)
                    ===
                    String(articleNumber)
                )
            )
            .filter(Boolean);

    if (favoriteArticles.length === 0) {

        return "";

    }

    const isCollapsed =
        areArticleFavoritesCollapsed();

    return `

        <button
            id="project-article-favorites-toggle"
            type="button"
            aria-expanded="${isCollapsed ? "false" : "true"}"
        >
            <span>
                ${isCollapsed ? "▶" : "▼"}
            </span>

            ${i18n.t("project.favorites")}
        </button>

        ${isCollapsed ? "" : `

            <div class="project-article-favorites-list">

                ${favoriteArticles.map(article => `

                    <div
                        class="project-article-favorite"
                        role="listitem"
                        draggable="true"
                        data-article-number="${article.articleNumber}"
                        title="${i18n.t("project.addArticle")}"
                    >

                        <span class="project-article-favorite-icon">
                            <img
                                class="${article.productImageUrl ? "article-product-image" : ""}"
                                src="${getArticleIcon(article)}"
                                alt=""
                            >
                        </span>

                        <span class="project-article-favorite-text">

                            <strong>
                                <span>
                                    ${article.articleNumber}
                                    ${renderSalesStatusWarning(article)}
                                </span>
                                ${renderArticleInfoButton()}
                            </strong>

                            <span>
                                ${article.manufacturerType ?? ""}
                            </span>

                        </span>

                        <button
                            class="project-article-favorite-remove"
                            type="button"
                            data-article-number="${article.articleNumber}"
                            title="${i18n.t("project.toggleFavorite")}"
                            aria-label="${i18n.t("project.toggleFavorite")}"
                        >★</button>

                    </div>

                `).join("")}

            </div>

        `}

    `;

}

function renderSalesStatusWarning(article) {
    if (!article?.salesforceSalesStatusWarning) return "";

    const label = i18n.t("articles.salesStatusWarning");
    return `
        <span
            class="sales-status-warning"
            role="img"
            aria-label="${escapeAttribute(label)}"
            title="${escapeAttribute(label)}"
        >⚠</span>
    `;
}

function areArticleFavoritesCollapsed() {

    return settings.getItem(
        articleFavoritesCollapsedStorageKey
    )
    ===
    "true";

}

function saveArticleFavoritesCollapsed(
    isCollapsed
) {

    settings.setItem(
        articleFavoritesCollapsedStorageKey,
        isCollapsed
            ? "true"
            : "false"
    );

}

function getFavoriteArticleNumbers() {

    return new Set(
        getFavoriteArticleNumberList()
    );

}

function getFavoriteArticleNumberList() {

    try {

        return JSON.parse(
                settings.getItem(
                    articleFavoritesStorageKey
                )
                ||
                "[]"
            ).map(String);

    } catch (error) {

        return [];

    }

}

function saveFavoriteArticleNumberList(
    favoriteArticleNumbers
) {

    settings.setItem(
        articleFavoritesStorageKey,
        JSON.stringify(
            favoriteArticleNumbers.map(String)
        )
    );

}

function saveFavoriteArticleNumbers(
    favoriteArticleNumbers
) {

    settings.setItem(
        articleFavoritesStorageKey,
        JSON.stringify(
            Array.from(
                favoriteArticleNumbers
            )
        )
    );

}

function getProjectStructurePriceMode(
    projectId
) {
    const storedPriceMode = settings.getItem(
        `${projectStructurePriceModeStorageKey}.${projectId}`
    );

    return storedPriceMode === "list"
        ? "list"
        : "discounted";
}

function saveProjectStructurePriceMode(
    projectId,
    priceMode
) {
    settings.setItem(
        `${projectStructurePriceModeStorageKey}.${projectId}`,
        priceMode
    );
}

function getProjectStructureWidth(
    projectId
) {
    const storedWidth = Number(
        settings.getItem(
            `${projectStructureWidthStorageKey}.${projectId}`
        )
    );

    return Number.isFinite(storedWidth)
        && storedWidth >= minimumProjectStructureWidth
        ? storedWidth
        : defaultProjectStructureWidth;
}

function saveProjectStructureWidth(
    projectId,
    width
) {
    settings.setItem(
        `${projectStructureWidthStorageKey}.${projectId}`,
        String(Math.round(width))
    );
}

function registerProjectEditorResizer(
    projectId
) {
    const editor =
        document.querySelector(
            ".project-editor"
        );
    const resizer =
        editor?.querySelector(
            ".project-editor-resizer"
        );

    if (!editor || !resizer) {
        return;
    }

    let preferredWidth =
        getProjectStructureWidth(projectId);
    let renderedWidth = preferredWidth;
    let dragStartX = 0;
    let dragStartWidth = 0;

    const applyWidth = width => {
        const maximumWidth = Math.max(
            minimumProjectStructureWidth,
            editor.clientWidth
                - resizer.offsetWidth
                - minimumProjectArticlesWidth
        );

        renderedWidth = Math.min(
            maximumWidth,
            Math.max(
                minimumProjectStructureWidth,
                width
            )
        );

        editor.style.setProperty(
            "--project-structure-width",
            `${renderedWidth}px`
        );
        resizer.setAttribute(
            "aria-valuemin",
            String(minimumProjectStructureWidth)
        );
        resizer.setAttribute(
            "aria-valuemax",
            String(Math.round(maximumWidth))
        );
        resizer.setAttribute(
            "aria-valuenow",
            String(Math.round(renderedWidth))
        );
    };

    const finishResize = event => {
        if (!resizer.classList.contains("dragging")) {
            return;
        }

        resizer.classList.remove("dragging");
        document.body.classList.remove(
            "project-editor-resizing"
        );

        if (resizer.hasPointerCapture(event.pointerId)) {
            resizer.releasePointerCapture(event.pointerId);
        }

        preferredWidth = renderedWidth;
        saveProjectStructureWidth(
            projectId,
            preferredWidth
        );
    };

    resizer.addEventListener(
        "pointerdown",
        event => {
            if (event.button !== 0) {
                return;
            }

            dragStartX = event.clientX;
            dragStartWidth = renderedWidth;
            resizer.classList.add("dragging");
            document.body.classList.add(
                "project-editor-resizing"
            );
            resizer.setPointerCapture(event.pointerId);
            event.preventDefault();
        }
    );

    resizer.addEventListener(
        "pointermove",
        event => {
            if (!resizer.classList.contains("dragging")) {
                return;
            }

            applyWidth(
                dragStartWidth
                    + event.clientX
                    - dragStartX
            );
        }
    );

    resizer.addEventListener("pointerup", finishResize);
    resizer.addEventListener("pointercancel", finishResize);
    resizer.addEventListener(
        "keydown",
        event => {
            if (event.key !== "ArrowLeft"
                && event.key !== "ArrowRight") {
                return;
            }

            preferredWidth = renderedWidth
                + (event.key === "ArrowRight" ? 10 : -10);
            applyWidth(preferredWidth);
            preferredWidth = renderedWidth;
            saveProjectStructureWidth(
                projectId,
                preferredWidth
            );
            event.preventDefault();
        }
    );
    resizer.addEventListener(
        "dblclick",
        () => {
            preferredWidth = defaultProjectStructureWidth;
            applyWidth(preferredWidth);
            saveProjectStructureWidth(
                projectId,
                renderedWidth
            );
        }
    );

    applyWidth(preferredWidth);

    if (typeof ResizeObserver !== "undefined") {
        const resizeObserver = new ResizeObserver(
            () => applyWidth(preferredWidth)
        );
        resizeObserver.observe(editor);
    }
}

function registerProjectStructurePriceToggle(
    projectId
) {
    const toggle =
        document.querySelector(
            ".project-structure-price-toggle"
        );

    if (!toggle) {
        return;
    }

    toggle.addEventListener(
        "click",
        event => {
            const button =
                event.target.closest(
                    "button[data-price-mode]"
                );

            if (!button) {
                return;
            }

            currentStructurePriceMode =
                button.dataset.priceMode
                ===
                "discounted"
                    ? "discounted"
                    : "list";

            saveProjectStructurePriceMode(
                projectId,
                currentStructurePriceMode
            );

            toggle
                .querySelectorAll(
                    "button[data-price-mode]"
                )
                .forEach(toggleButton => {
                    const isActive =
                        toggleButton.dataset.priceMode
                        ===
                        currentStructurePriceMode;
                    toggleButton.classList.toggle(
                        "active",
                        isActive
                    );
                    toggleButton.setAttribute(
                        "aria-pressed",
                        String(isActive)
                    );
                });

            updateProjectStructurePrices();
        }
    );
}

function registerProjectArticleSwapMode() {
    const button = document.getElementById(
        "project-article-swap-toggle"
    );

    if (!button) {
        return;
    }

    const updateButton = () => {
        button.classList.toggle(
            "active",
            articleSwapMode
        );
        button.setAttribute(
            "aria-pressed",
            String(articleSwapMode)
        );
        button.title = i18n.t(
            articleSwapMode
                ? "project.articleSwapModeActive"
                : "project.articleSwapMode"
        );
    };

    button.addEventListener(
        "click",
        () => {
            articleSwapMode = !articleSwapMode;
            updateButton();
            clearArticleDropIndicators();
        }
    );

    updateButton();
}

function getProjectNodeLabelSettings(nodeId) {

    const settings = currentProjectNodeLabelSettings.find(item =>
        String(item.projectNodeId) === String(nodeId)
    );

    return {
        projectNodeId: Number(nodeId),
        inheritToChildren: settings == null
            || (settings.inheritToChildren !== 0 && settings.inheritToChildren !== false),
        inheritFromParent: settings == null
            || (settings.inheritFromParent !== 0 && settings.inheritFromParent !== false)
    };

}

function getProjectNodeLabelState(nodes = currentNodes) {

    const localLabelsByNodeId = new Map();
    currentProjectNodeLabels.forEach(label => {
        const nodeId = String(label.projectNodeId);
        if (!localLabelsByNodeId.has(nodeId)) {
            localLabelsByNodeId.set(nodeId, []);
        }
        localLabelsByNodeId.get(nodeId).push(label);
    });

    const hiddenByNodeId = new Map();
    currentProjectNodeLabelHidden.forEach(item => {
        const nodeId = String(item.projectNodeId);
        if (!hiddenByNodeId.has(nodeId)) {
            hiddenByNodeId.set(nodeId, new Set());
        }
        hiddenByNodeId.get(nodeId).add(String(item.sourceProjectNodeLabelId ?? item));
    });

    const nodesByParentId = new Map();
    const nodeIds = new Set(nodes.map(node => String(node.id)));
    nodes.forEach(node => {
        const parentId = node.parentId != null && nodeIds.has(String(node.parentId))
            ? String(node.parentId)
            : "root";
        if (!nodesByParentId.has(parentId)) {
            nodesByParentId.set(parentId, []);
        }
        nodesByParentId.get(parentId).push(node);
    });
    nodesByParentId.forEach(children => children.sort((first, second) =>
        Number(first.sortOrder || first.id) - Number(second.sortOrder || second.id)
    ));

    const effectiveLabelsByNodeId = new Map();
    const inheritedLabelsByNodeId = new Map();
    const visit = (node, incomingLabels = []) => {
        const nodeId = String(node.id);
        const settings = getProjectNodeLabelSettings(node.id);
        const inheritedLabels = node.parentId == null || settings.inheritFromParent
            ? incomingLabels
            : [];
        inheritedLabelsByNodeId.set(nodeId, inheritedLabels);

        const hiddenIds = hiddenByNodeId.get(nodeId) ?? new Set();
        const visibleInheritedLabels = inheritedLabels
            .filter(label => !hiddenIds.has(String(label.sourceProjectNodeLabelId)))
            .map(label => ({
                ...label,
                projectNodeId: node.id,
                isInherited: true
            }));
        const ownLabels = (localLabelsByNodeId.get(nodeId) ?? [])
            .map(label => ({
                ...label,
                projectNodeId: node.id,
                isInherited: false,
                sourceProjectNodeId: node.id,
                sourceProjectNodeLabelId: label.id
            }));
        const effectiveLabels = [...visibleInheritedLabels, ...ownLabels];
        effectiveLabelsByNodeId.set(nodeId, effectiveLabels);

        const labelsForChildren = settings.inheritToChildren
            ? effectiveLabels
            : [];
        (nodesByParentId.get(nodeId) ?? []).forEach(child =>
            visit(child, labelsForChildren)
        );
    };

    (nodesByParentId.get("root") ?? []).forEach(node => visit(node));

    return {
        effectiveLabelsByNodeId,
        inheritedLabelsByNodeId
    };

}

function getEffectiveProjectNodeLabels(nodes = currentNodes) {

    const state = getProjectNodeLabelState(nodes);
    return Array.from(state.effectiveLabelsByNodeId.values()).flat();

}

function getProjectNodeInheritedLabels(nodeId, nodes = currentNodes) {

    return getProjectNodeLabelState(nodes)
        .inheritedLabelsByNodeId
        .get(String(nodeId))
        ?? [];

}

function getProjectArticleLabelSettings(articleId) {

    const settings = currentProjectArticleLabelSettings.find(item =>
        String(item.projectNodeArticleId) === String(articleId)
    );

    return {
        projectNodeArticleId: Number(articleId),
        inheritFromParent: settings == null
            || (settings.inheritFromParent !== 0 && settings.inheritFromParent !== false)
    };

}

function getProjectArticleInheritedLabels(article, nodes = currentNodes, effectiveNodeLabels = null) {

    if (!getProjectArticleLabelSettings(article.id).inheritFromParent) {
        return [];
    }
    if (!getProjectNodeLabelSettings(article.projectNodeId).inheritToChildren) {
        return [];
    }

    const hiddenIds = new Set(
        currentProjectArticleLabelHidden
            .filter(item => String(item.projectNodeArticleId) === String(article.id))
            .map(item => String(item.sourceProjectNodeLabelId ?? item))
    );

    return (effectiveNodeLabels ?? getEffectiveProjectNodeLabels(nodes))
        .filter(label => String(label.projectNodeId) === String(article.projectNodeId))
        .filter(label => !hiddenIds.has(String(label.sourceProjectNodeLabelId)))
        .map(label => ({
            ...label,
            projectNodeArticleId: article.id,
            isInherited: true
        }));

}

function getEffectiveProjectArticleLabels(articles = currentNodeArticles, nodes = currentNodes) {

    const effectiveNodeLabels = getEffectiveProjectNodeLabels(nodes);

    return articles.flatMap(article => [
        ...getProjectArticleInheritedLabels(article, nodes, effectiveNodeLabels),
        ...currentProjectArticleLabels
            .filter(label => String(label.projectNodeArticleId) === String(article.id))
            .map(label => ({
                ...label,
                isInherited: false,
                sourceProjectNodeArticleLabelId: label.id
            }))
    ]);

}

// Render Nodes
function renderNodes(nodes, nodeArticles, articles, nodeTotals, nodeLabels = [], articleLabels = []) {
    return renderChildNodes(nodes, nodeArticles, articles, nodeTotals, null, nodeLabels, articleLabels);
}

function renderChildNodes(nodes, nodeArticles, articles, nodeTotals, parentId, nodeLabels = [], articleLabels = []) {

    const labelsByNodeId = new Map();
    nodeLabels.forEach(label => {
        const key = String(label.projectNodeId ?? label.nodeId ?? "");
        if (!key) return;
        if (!labelsByNodeId.has(key)) labelsByNodeId.set(key, []);
        labelsByNodeId.get(key).push(label);
    });
    const articleLabelsById = new Map();
    articleLabels.forEach(label => {
        const key = String(label.projectNodeArticleId ?? label.articleId ?? "");
        if (!key) return;
        if (!articleLabelsById.has(key)) articleLabelsById.set(key, []);
        articleLabelsById.get(key).push(label);
    });

    const getArticlesForNode =
        nodeId =>
            nodeArticles.filter(
                article =>
                    String(article.projectNodeId)
                    ===
                    String(nodeId)
            )
            .sort(compareNodeArticleOrder);

    const childNodes =
        nodes
            .filter(node =>
                String(node.parentId) === String(parentId)
                ||
                (
                    parentId === null
                    &&
                    node.parentId === null
                )
            );
    const directArticles =
        parentId === null
            ? []
            : getArticlesForNode(parentId);

    return [
        ...childNodes.map(node => ({
            kind: "node",
            id: node.id,
            sortOrder: node.sortOrder,
            node
        })),
        ...directArticles.map(article => ({
            kind: "article",
            id: article.id,
            sortOrder: article.sortOrder,
            article
        }))
    ]
        .sort(compareProjectStructureItemOrder)
        .map(item => {

            if (item.kind === "article") {

                const fullArticle =
                    articles.find(
                        article =>
                            article.articleNumber
                            ===
                            item.article.articleNumber
                    );

                return renderNodeArticle(
                    parentId,
                    item.article.articleNumber,
                    fullArticle,
                    item.article,
                    articleLabelsById.get(String(item.article.id)) ?? []
                );

            }

            const node = item.node;
            const hasChildContent =
                nodes.some(child => String(child.parentId) === String(node.id))
                || nodeArticles.some(article => String(article.projectNodeId) === String(node.id));
            const nodeIsCollapsed = hasChildContent && isNodeCollapsed(node.id);

            const nextNodeType =
                getNextNodeType(node.type);

            const additionalNodeTypes =
                getAdditionalNodeTypes(node.type);

            const addNodeLabel =
                nextNodeType
                    ? getAddNodeLabel(
                        nextNodeType.type
                    )
                    : "";

            return `

            <div class="project-node-wrapper">

                <div
                    class="project-node"
                    data-id="${node.id}"
                    data-type="${node.type}"
                    data-parent-id="${node.parentId ?? ""}"
                    draggable="true"
                >

                    <span class="project-node-main">

                    <span
                        class="node-toggle"
                        data-id="${node.id}"
                    >

                        ${hasChildContent
                            ? (nodeIsCollapsed ? "▶" : "▼")
                            : ""}

                    </span>

                        <span
                            class="project-node-icon"
                            style="color: ${escapeAttribute(getProjectNodeOverviewIconColor(node))}"
                            aria-hidden="true"
                        >
                            ${getNodeIcon(node.type)}
                        </span>

                        <span class="project-node-name">
                            ${node.name}
                        </span>

                        <span class="project-node-total">
                            (${formatCurrency(nodeTotals.get(String(node.id)) ?? 0)})
                        </span>

                        ${renderProjectNodeLabels(labelsByNodeId.get(String(node.id)) ?? [])}

                    </span>

                    ${nextNodeType ? `

                        <button
                            class="node-add"
                            type="button"
                            data-id="${node.id}"
                            data-type="${node.type}"
                            title="${addNodeLabel}"
                            aria-label="${addNodeLabel}"
                        >

                            +

                        </button>

                    ` : ""}

                    <div class="project-node-menu">

                        <button
                            class="project-node-menu-button"
                            type="button"
                            title="${i18n.t("project.positionMenu")}"
                            aria-label="${i18n.t("project.openPositionMenu")}"
                        >
                            ⋮
                        </button>

                        <div class="project-node-menu-options">

                            ${additionalNodeTypes.map(option => `
                                <button
                                    type="button"
                                    data-action="add-node"
                                    data-node-type="${option.type}"
                                >
                                    ${option.label}
                                </button>
                            `).join("")}

                            <button
                                type="button"
                                data-action="properties"
                            >
                                ${i18n.t("project.properties")}
                            </button>

                            <button
                                type="button"
                                data-action="labels"
                            >
                                ${i18n.t("project.editLabels")}
                            </button>

                            ${renderProjectLabelTemplateSubmenu()}

                            <button
                                type="button"
                                data-action="position-name"
                            >
                                ${i18n.t("project.positionName")}
                            </button>

                            <button
                                type="button"
                                data-action="duplicate"
                            >
                                ${i18n.t("project.duplicate")}
                            </button>

                            <button
                                type="button"
                                data-action="delete"
                            >
                                ${i18n.t("project.delete")}
                            </button>

                        </div>

                    </div>

                </div>

                <div
                    class="project-node-children"
                    style="
                        display:
                        ${
                            nodeIsCollapsed
                                ? "none"
                                : "block"
                        };
                    "
                >
                    ${renderChildNodes(
                        nodes,
                        nodeArticles,
                        articles,
                        nodeTotals,
                        node.id,
                        nodeLabels,
                        articleLabels
                    )}

                </div>

            </div>

        `;

        }).join("");

}

function renderProjectNodeLabels(labels = [], extraClass = "") {
    if (!labels.length) {
        return "";
    }
    return `
        <span class="project-node-labels ${escapeAttribute(extraClass)}" aria-label="${escapeAttribute(i18n.t("project.labels"))}">
            ${labels
                .slice()
                .sort((first, second) => Number(first.sortOrder || 0) - Number(second.sortOrder || 0))
                .map(label => `
                    <span
                        class="project-node-label${label.isInherited ? " project-node-label-inherited" : ""}"
                        style="--project-label-color:${escapeAttribute(label.color || "#2f6fb4")}"
                        title="${escapeAttribute(label.isInherited ? `${label.text} (${i18n.t("project.inheritedLabel")})` : label.text)}"
                    >${escapeHtml(label.text)}</span>
                `).join("")}
        </span>
    `;
}

function getProjectLabelTemplateLabels(template) {

    if (Array.isArray(template?.labels) && template.labels.length > 0) {
        return template.labels.map(label => ({ ...label }));
    }

    return template?.text
        ? [{
            text: template.text,
            color: template.color,
            side: template.side,
            sortOrder: template.sortOrder
        }]
        : [];

}

function renderProjectLabelTemplateSubmenu() {

    const templateButtons = currentProjectLabelTemplates.length > 0
        ? currentProjectLabelTemplates.map(template => `
            <button
                type="button"
                data-action="apply-label-template"
                data-template-id="${escapeAttribute(template.id)}"
            >${escapeHtml(template.name)}</button>
        `).join("")
        : `<span class="project-menu-submenu-empty">${escapeHtml(i18n.t("project.noLabelTemplates"))}</span>`;

    return `
        <div class="project-menu-submenu">
            <button
                type="button"
                class="project-menu-submenu-button"
                data-action="label-template-menu"
                aria-haspopup="true"
            >
                ${i18n.t("project.labelTemplate")}
                <span aria-hidden="true">›</span>
            </button>
            <div class="project-menu-submenu-options">
                ${templateButtons}
                <button
                    type="button"
                    data-action="create-label-template"
                >${i18n.t("project.createLabelTemplate")}</button>
            </div>
        </div>
    `;

}

async function applyProjectLabelTemplate({
    templateId,
    existingLabels,
    saveUrl,
    onSaved = () => {}
}) {

    const template = currentProjectLabelTemplates.find(item =>
        String(item.id) === String(templateId)
    );

    if (!template) {
        return false;
    }

    const labels = [
        ...existingLabels,
        ...getProjectLabelTemplateLabels(template)
    ]
        .filter(label => String(label.text ?? "").trim())
        .map((label, index) => ({
            ...label,
            sortOrder: index
        }));

    const response = await fetch(saveUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ labels })
    });
    const result = await response.json();

    if (!response.ok) {
        await showAlert(
            result.error || i18n.t("project.labelsSaveFailed"),
            { title: i18n.t("project.labelTemplate") }
        );
        return false;
    }

    onSaved(result.labels ?? []);
    return true;

}

function openProjectLabelTemplateEditor({ template = null, initialLabels = [] } = {}) {

    return new Promise(resolve => {
        const startingLabels = getProjectLabelTemplateLabels(template);
        const rows = (startingLabels.length > 0 ? startingLabels : initialLabels)
            .map(label => ({ ...label }));
        if (rows.length === 0) {
            rows.push({ text: "", color: "#2f6fb4", side: "left", sortOrder: 0 });
        }

        const backdrop = document.createElement("div");
        backdrop.className = "project-modal-backdrop";
        backdrop.innerHTML = `
            <form class="project-modal project-labels-modal">
                <h3>${escapeHtml(template ? i18n.t("project.replaceLabelTemplate") : i18n.t("project.createLabelTemplate"))}</h3>
                <p class="project-properties-hint">${escapeHtml(i18n.t("project.labelTemplateHint"))}</p>
                <input
                    type="text"
                    data-role="template-name"
                    maxlength="80"
                    value="${escapeAttribute(template?.name ?? "")}"
                    placeholder="${escapeAttribute(i18n.t("project.templateName"))}"
                    required
                >
                <div class="project-label-rows" data-role="label-rows"></div>
                <button type="button" data-action="add-label">${escapeHtml(i18n.t("project.addLabel"))}</button>
                <div class="project-modal-actions">
                    <button type="button" data-action="cancel">${escapeHtml(i18n.t("project.cancel"))}</button>
                    <button type="submit">${escapeHtml(i18n.t("project.save"))}</button>
                </div>
            </form>
        `;

        const rowsContainer = backdrop.querySelector("[data-role=label-rows]");
        const renderRows = () => {
            rowsContainer.innerHTML = rows.map((label, index) => `
                <div class="project-label-row" data-label-index="${index}">
                    <input type="text" data-field="text" maxlength="80" value="${escapeAttribute(label.text ?? "")}" placeholder="${escapeAttribute(i18n.t("project.labelText"))}">
                    <input type="color" data-field="color" value="${/^#[0-9a-f]{6}$/i.test(label.color) ? label.color : "#2f6fb4"}" title="${escapeAttribute(i18n.t("project.labelColor"))}">
                    <select data-field="side">
                        <option value="left" ${label.side !== "right" ? "selected" : ""}>${escapeHtml(i18n.t("project.labelLeft"))}</option>
                        <option value="right" ${label.side === "right" ? "selected" : ""}>${escapeHtml(i18n.t("project.labelRight"))}</option>
                    </select>
                    <button type="button" data-action="remove-label">${escapeHtml(i18n.t("project.removeLabel"))}</button>
                </div>
            `).join("");
        };
        const close = result => {
            backdrop.remove();
            resolve(result);
        };

        renderRows();
        backdrop.addEventListener("click", async event => {
            if (event.target === backdrop || event.target.closest("[data-action=cancel]")) {
                close(null);
                return;
            }
            const actionButton = event.target.closest("[data-action]");
            if (!actionButton) return;
            const action = actionButton.dataset.action;
            if (action === "add-label") {
                rows.push({ text: "", color: "#2f6fb4", side: "left", sortOrder: rows.length });
                renderRows();
            } else if (action === "remove-label") {
                rows.splice(Number(actionButton.closest("[data-label-index]")?.dataset.labelIndex), 1);
                if (!rows.length) rows.push({ text: "", color: "#2f6fb4", side: "left", sortOrder: 0 });
                renderRows();
            }
        });
        backdrop.addEventListener("input", event => {
            const field = event.target.closest("[data-field]");
            if (!field) return;
            const row = rows[Number(field.closest("[data-label-index]")?.dataset.labelIndex)];
            if (row) row[field.dataset.field] = field.value;
        });
        backdrop.addEventListener("change", event => {
            const field = event.target.closest("[data-field]");
            if (!field) return;
            const row = rows[Number(field.closest("[data-label-index]")?.dataset.labelIndex)];
            if (row) row[field.dataset.field] = field.value;
        });
        backdrop.querySelector("form").addEventListener("submit", async event => {
            event.preventDefault();
            const name = backdrop.querySelector("[data-role=template-name]").value.trim();
            const labels = rows
                .filter(label => String(label.text ?? "").trim())
                .map((label, index) => ({ ...label, sortOrder: index }));
            if (!name || labels.length === 0) {
                await showAlert(i18n.t("project.templateRequired"), { title: i18n.t("project.labelTemplate") });
                return;
            }
            const response = await fetch(
                template
                    ? `/api/projectNodeLabels/templates/${template.id}`
                    : "/api/projectNodeLabels/templates",
                {
                    method: template ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, labels })
                }
            );
            const result = await response.json();
            if (!response.ok) {
                await showAlert(result.error || i18n.t("project.templateSaveFailed"), { title: i18n.t("project.labelTemplate") });
                return;
            }
            currentProjectLabelTemplates = template
                ? currentProjectLabelTemplates.map(item => String(item.id) === String(result.id) ? result : item)
                : [...currentProjectLabelTemplates, result];
            close(result);
        });

        document.body.appendChild(backdrop);
    });

}

async function deleteProjectLabelTemplate(templateId) {

    const template = currentProjectLabelTemplates.find(item =>
        String(item.id) === String(templateId)
    );
    if (!template) {
        return false;
    }

    const confirmed = await showConfirm(
        i18n.t("project.labelTemplateDeleteConfirm").replace("{name}", template.name),
        { title: i18n.t("project.deleteLabelTemplate") }
    );
    if (!confirmed) {
        return false;
    }

    const response = await fetch(`/api/projectNodeLabels/templates/${template.id}`, {
        method: "DELETE"
    });
    const result = await response.json();
    if (!response.ok) {
        await showAlert(result.error || i18n.t("project.templateDeleteFailed"), {
            title: i18n.t("project.deleteLabelTemplate")
        });
        return false;
    }

    currentProjectLabelTemplates = currentProjectLabelTemplates.filter(item =>
        String(item.id) !== String(template.id)
    );
    return true;

}

function openProjectNodeLabelsModal({ projectId, node }) {
    const settings = getProjectNodeLabelSettings(node.id);
    const inheritedLabels = getProjectNodeInheritedLabels(node.id);
    const hiddenLabelIds = currentProjectNodeLabelHidden
        .filter(item => String(item.projectNodeId) === String(node.id))
        .map(item => item.sourceProjectNodeLabelId);
    return openProjectLabelsModal({
        targetType: "node",
        targetId: node.id,
        projectId,
        title: `${i18n.t("project.editLabels")}: ${node.name}`,
        existingLabels: currentProjectNodeLabels.filter(label =>
            String(label.projectNodeId) === String(node.id)
        ),
        nodeInheritance: {
            ...settings,
            isRoot: node.parentId == null
        },
        inheritedLabels,
        hiddenLabelIds,
        saveUrl: `/api/projectNodeLabels/node/${node.id}`,
        onSaved: result => {
            const labels = result.labels ?? [];
            currentProjectNodeLabels = currentProjectNodeLabels
                .filter(label => String(label.projectNodeId) !== String(node.id))
                .concat(labels);
            currentProjectNodeLabelSettings = currentProjectNodeLabelSettings
                .filter(item => String(item.projectNodeId) !== String(node.id))
                .concat(result.settings ?? settings);
            currentProjectNodeLabelHidden = currentProjectNodeLabelHidden
                .filter(item => String(item.projectNodeId) !== String(node.id))
                .concat((result.hiddenLabelIds ?? []).map(sourceProjectNodeLabelId => ({
                    projectNodeId: node.id,
                    sourceProjectNodeLabelId
                })));
        }
    });
}

function openProjectArticleLabelsModal({ projectId, article }) {
    const articleName = article.positionName || article.articleNumber || i18n.t("project.article");
    const articleSettings = getProjectArticleLabelSettings(article.id);
    const inheritedLabels = getProjectArticleInheritedLabels(article);
    const hiddenLabelIds = currentProjectArticleLabelHidden
        .filter(item => String(item.projectNodeArticleId) === String(article.id))
        .map(item => item.sourceProjectNodeLabelId);
    return openProjectLabelsModal({
        targetType: "article",
        targetId: article.id,
        projectId,
        title: `${i18n.t("project.editLabels")}: ${articleName}`,
        existingLabels: currentProjectArticleLabels.filter(label =>
            String(label.projectNodeArticleId) === String(article.id)
        ),
        articleInheritance: articleSettings,
        inheritedLabels,
        hiddenLabelIds,
        saveUrl: `/api/projectArticleLabels/article/${article.id}`,
        onSaved: result => {
            const labels = result.labels ?? [];
            currentProjectArticleLabels = currentProjectArticleLabels
                .filter(label => String(label.projectNodeArticleId) !== String(article.id))
                .concat(labels);
            currentProjectArticleLabelSettings = currentProjectArticleLabelSettings
                .filter(item => String(item.projectNodeArticleId) !== String(article.id))
                .concat(result.settings ?? articleSettings);
            currentProjectArticleLabelHidden = currentProjectArticleLabelHidden
                .filter(item => String(item.projectNodeArticleId) !== String(article.id))
                .concat((result.hiddenLabelIds ?? []).map(sourceProjectNodeLabelId => ({
                    projectNodeArticleId: article.id,
                    sourceProjectNodeLabelId
                })));
        }
    });
}

function openProjectLabelsModal({
    targetType,
    targetId,
    projectId,
    title,
    existingLabels,
    nodeInheritance = null,
    articleInheritance = null,
    inheritedLabels = [],
    hiddenLabelIds = [],
    saveUrl,
    onSaved = () => {}
}) {
    return new Promise(resolve => {
    const existing = existingLabels
        .slice()
        .sort((first, second) => Number(first.sortOrder || 0) - Number(second.sortOrder || 0));
    const backdrop = document.createElement("div");
    backdrop.className = "project-modal-backdrop";
    const hiddenInheritedLabelIds = new Set(hiddenLabelIds.map(value => String(value)));
    backdrop.innerHTML = `
        <form class="project-modal project-labels-modal">
            <h3>${escapeHtml(title)}</h3>
            <p class="project-properties-hint">${escapeHtml(i18n.t("project.labelsHint"))}</p>
            <div class="project-label-template-toolbar" data-role="template-toolbar">
                <select data-role="template-select">
                    <option value="">${escapeHtml(i18n.t("project.noTemplate"))}</option>
                    ${currentProjectLabelTemplates.map(template => `
                        <option value="${template.id}">${escapeHtml(template.name)}</option>
                    `).join("")}
                </select>
                <button type="button" data-action="use-template">${escapeHtml(i18n.t("project.useTemplate"))}</button>
                <button type="button" data-action="create-label-template">${escapeHtml(i18n.t("project.createLabelTemplate"))}</button>
                <button type="button" data-action="edit-label-template">${escapeHtml(i18n.t("project.replaceLabelTemplate"))}</button>
                <button type="button" data-action="delete-label-template">${escapeHtml(i18n.t("project.deleteLabelTemplate"))}</button>
            </div>
            ${nodeInheritance || articleInheritance || inheritedLabels.length > 0 ? `
                <fieldset class="project-label-inheritance">
                    <legend>${escapeHtml(i18n.t("project.labelInheritance"))}</legend>
                    ${nodeInheritance ? `
                        <label>
                            <input type="checkbox" data-role="inherit-to-children" ${nodeInheritance.inheritToChildren ? "checked" : ""}>
                            ${escapeHtml(i18n.t("project.inheritToChildren"))}
                        </label>
                        ${nodeInheritance.isRoot ? "" : `
                            <label>
                                <input type="checkbox" data-role="inherit-from-parent" ${nodeInheritance.inheritFromParent ? "checked" : ""}>
                                ${escapeHtml(i18n.t("project.inheritFromParent"))}
                            </label>
                        `}
                    ` : articleInheritance ? `
                        <label>
                            <input type="checkbox" data-role="inherit-from-parent" ${articleInheritance.inheritFromParent ? "checked" : ""}>
                            ${escapeHtml(i18n.t("project.inheritFromParent"))}
                        </label>
                    ` : ""}
                </fieldset>
                <div class="project-inherited-labels" data-role="inherited-labels"></div>
            ` : ""}
            <div class="project-label-rows" data-role="label-rows"></div>
            <button type="button" data-action="add-label">${escapeHtml(i18n.t("project.addLabel"))}</button>
            <div class="project-modal-actions">
                <button type="button" data-action="cancel">${escapeHtml(i18n.t("project.cancel"))}</button>
                <button type="submit">${escapeHtml(i18n.t("project.save"))}</button>
            </div>
        </form>
    `;

    const rowsContainer = backdrop.querySelector("[data-role=label-rows]");
    let rows = existing.length > 0
        ? existing.map(label => ({ ...label }))
        : [{ text: "", color: "#2f6fb4", side: "left", sortOrder: 0 }];
    const renderRows = () => {
        rowsContainer.innerHTML = rows.map((label, index) => `
            <div class="project-label-row" data-label-index="${index}">
                <input type="text" data-field="text" maxlength="80" value="${escapeAttribute(label.text)}" placeholder="${escapeAttribute(i18n.t("project.labelText"))}">
                <input type="color" data-field="color" value="${/^#[0-9a-f]{6}$/i.test(label.color) ? label.color : "#2f6fb4"}" title="${escapeAttribute(i18n.t("project.labelColor"))}">
                <select data-field="side">
                    <option value="left" ${label.side !== "right" ? "selected" : ""}>${escapeHtml(i18n.t("project.labelLeft"))}</option>
                    <option value="right" ${label.side === "right" ? "selected" : ""}>${escapeHtml(i18n.t("project.labelRight"))}</option>
                </select>
                <button type="button" data-action="remove-label">${escapeHtml(i18n.t("project.removeLabel"))}</button>
            </div>
        `).join("");
    };
    const inheritedLabelsContainer = backdrop.querySelector("[data-role=inherited-labels]");
    const renderInheritedLabels = () => {
        if (!inheritedLabelsContainer) return;
        inheritedLabelsContainer.innerHTML = inheritedLabels.length === 0
            ? `<p class="project-properties-hint">${escapeHtml(i18n.t("project.noInheritedLabels"))}</p>`
            : `
                <div class="project-inherited-labels-title">${escapeHtml(i18n.t("project.inheritedLabels"))}</div>
                ${inheritedLabels.map(label => {
                    const sourceId = String(label.sourceProjectNodeLabelId);
                    const hidden = hiddenInheritedLabelIds.has(sourceId);
                    return `
                        <div class="project-inherited-label-row">
                            <span
                                class="project-node-label${hidden ? " project-node-label-inherited-hidden" : " project-node-label-inherited"}"
                                style="--project-label-color:${escapeAttribute(label.color || "#2f6fb4")}"
                            >${escapeHtml(label.text)}</span>
                            ${nodeInheritance || articleInheritance ? `
                                <label>
                                    <input type="checkbox" data-action="toggle-inherited-label" data-source-label-id="${escapeAttribute(sourceId)}" ${hidden ? "checked" : ""}>
                                    ${escapeHtml(i18n.t("project.hideInheritedLabel"))}
                                </label>
                            ` : `<span class="project-properties-hint">${escapeHtml(i18n.t("project.inheritedLabel"))}</span>`}
                        </div>
                    `;
                }).join("")}
            `;
    };
    const refreshLabelTemplateSelect = () => {
        const select = backdrop.querySelector("[data-role=template-select]");
        if (!select) return;
        const selectedValue = select.value;
        select.innerHTML = `
            <option value="">${escapeHtml(i18n.t("project.noTemplate"))}</option>
            ${currentProjectLabelTemplates.map(template => `
                <option value="${template.id}">${escapeHtml(template.name)}</option>
            `).join("")}
        `;
        select.value = selectedValue;
    };
    const close = result => {
        backdrop.remove();
        resolve(result);
    };
    renderRows();
    renderInheritedLabels();

    backdrop.addEventListener("click", async event => {
        if (event.target === backdrop || event.target.closest("[data-action=cancel]")) {
            close(null);
            return;
        }
        const actionButton = event.target.closest("[data-action]");
        if (!actionButton) return;
        const action = actionButton.dataset.action;
        if (action === "add-label") {
            rows.push({ text: "", color: "#2f6fb4", side: "left", sortOrder: rows.length });
            renderRows();
        } else if (action === "remove-label") {
            const row = actionButton.closest("[data-label-index]");
            rows.splice(Number(row?.dataset.labelIndex), 1);
            if (!rows.length) rows.push({ text: "", color: "#2f6fb4", side: "left", sortOrder: 0 });
            renderRows();
        } else if (action === "use-template") {
            const templateId = backdrop.querySelector("[data-role=template-select]").value;
            const template = currentProjectLabelTemplates.find(item => String(item.id) === String(templateId));
            if (template) {
                rows.push(...getProjectLabelTemplateLabels(template).map(label => ({
                    ...label,
                    sortOrder: rows.length
                })));
                renderRows();
            }
        } else if (action === "create-label-template") {
            await openProjectLabelTemplateEditor({ initialLabels: rows });
            refreshLabelTemplateSelect();
        } else if (action === "edit-label-template") {
            const templateId = backdrop.querySelector("[data-role=template-select]").value;
            const template = currentProjectLabelTemplates.find(item => String(item.id) === String(templateId));
            if (!template) {
                await showAlert(i18n.t("project.noTemplateSelected"), { title: i18n.t("project.labelTemplate") });
                return;
            }
            const updated = await openProjectLabelTemplateEditor({ template });
            if (updated) {
                refreshLabelTemplateSelect();
                backdrop.querySelector("[data-role=template-select]").value = String(updated.id);
            }
        } else if (action === "delete-label-template") {
            const templateId = backdrop.querySelector("[data-role=template-select]").value;
            if (await deleteProjectLabelTemplate(templateId)) {
                refreshLabelTemplateSelect();
            }
        } else if (action === "toggle-inherited-label") {
            const sourceId = String(actionButton.dataset.sourceLabelId);
            if (actionButton.checked) {
                hiddenInheritedLabelIds.add(sourceId);
            } else {
                hiddenInheritedLabelIds.delete(sourceId);
            }
            renderInheritedLabels();
        }
    });

    backdrop.addEventListener("input", event => {
        const field = event.target.closest("[data-field]");
        if (!field) return;
        const row = rows[Number(field.closest("[data-label-index]")?.dataset.labelIndex)];
        if (row) row[field.dataset.field] = field.value;
    });
    backdrop.addEventListener("change", event => {
        const field = event.target.closest("[data-field]");
        if (!field) return;
        const row = rows[Number(field.closest("[data-label-index]")?.dataset.labelIndex)];
        if (row) row[field.dataset.field] = field.value;
    });
    backdrop.querySelector("form").addEventListener("submit", async event => {
        event.preventDefault();
        const payload = {
            labels: rows
                .filter(label => String(label.text ?? "").trim())
                .map((label, index) => ({ ...label, sortOrder: index }))
        };
        if (nodeInheritance || articleInheritance) {
            if (nodeInheritance) {
                payload.inheritToChildren = backdrop.querySelector("[data-role=inherit-to-children]")?.checked !== false;
            }
            payload.inheritFromParent = nodeInheritance?.isRoot
                ? true
                : backdrop.querySelector("[data-role=inherit-from-parent]")?.checked !== false;
            payload.hiddenLabelIds = [...hiddenInheritedLabelIds].map(value => Number(value));
        }
        const response = await fetch(saveUrl, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (!response.ok) {
            await showAlert(result.error || i18n.t("project.labelsSaveFailed"), { title: i18n.t("project.editLabels") });
            return;
        }
        onSaved(result);
        close(result);
    });

    document.body.appendChild(backdrop);
    });
}

function compareProjectNodeOrder(
    first,
    second
) {

    const firstSortOrder =
        Number.isFinite(
            Number(first.sortOrder)
        )
            ? Number(first.sortOrder)
            : Number(first.id);

    const secondSortOrder =
        Number.isFinite(
            Number(second.sortOrder)
        )
            ? Number(second.sortOrder)
            : Number(second.id);

    if (firstSortOrder !== secondSortOrder) {

        return firstSortOrder - secondSortOrder;

    }

    return Number(first.id) - Number(second.id);

}

function compareProjectStructureItemOrder(
    first,
    second
) {

    const firstSortOrder =
        Number.isFinite(
            Number(first.sortOrder)
        )
            ? Number(first.sortOrder)
            : Number(first.id);

    const secondSortOrder =
        Number.isFinite(
            Number(second.sortOrder)
        )
            ? Number(second.sortOrder)
            : Number(second.id);

    if (firstSortOrder !== secondSortOrder) {

        return firstSortOrder - secondSortOrder;

    }

    if (first.kind !== second.kind) {

        return first.kind === "article"
            ? -1
            : 1;

    }

    return Number(first.id) - Number(second.id);

}

function renderNodeArticle(
    nodeId,
    articleNumber,
    fullArticle,
    nodeArticle = {},
    articleLabels = []
) {

    const quantity =
        Number(nodeArticle.quantity) || 1;

    const unitPrice =
        getStructureArticleUnitPrice(
            fullArticle,
            nodeArticle
        );
    const specialDiscount =
        getSpecialDiscountPercent(
            nodeArticle.specialDiscount
        );
    const specialPrice =
        getSpecialPrice(
            nodeArticle.specialPrice
        );

    const total =
        unitPrice
        *
        quantity;

    return `

        <div
            class="node-article"
            data-id="${nodeArticle.id ?? ""}"
            data-node-id="${nodeId}"
            data-article-number="${articleNumber}"
            data-quantity="${quantity}"
            draggable="true"
        >

            <input
                class="node-article-quantity-input"
                type="number"
                value="${quantity}"
                min="1"
                step="1"
                inputmode="numeric"
                title="${i18n.t("project.quantity")}"
                aria-label="${i18n.t("project.quantity")}"
            >

            <img
                src="${getArticleIcon(fullArticle)}"
                alt=""
            >

            <div class="node-article-content">

                ${nodeArticle.positionName ? `

                    <div class="node-article-position-name">

                        ${nodeArticle.positionName}

                    </div>

                ` : ""}

                <div class="node-article-header">

                    <span class="node-article-number">

                        ${articleNumber}
                        ${renderSalesStatusWarning(fullArticle)}

                    </span>

                    ${nodeArticle.isOptional ? `<span class="node-article-property-badge">${i18n.t("project.optional")}</span>` : ""}
                    ${nodeArticle.isAlternative ? `<span class="node-article-property-badge">${i18n.t("project.alternative")}</span>` : ""}
                    ${specialDiscount !== null ? `<span class="node-article-property-badge node-article-discount-badge">${formatQuantity(specialDiscount)} %</span>` : ""}
                    ${specialPrice !== null ? `<span class="node-article-property-badge node-article-price-badge">${formatArticleInfoPrice(specialPrice, fullArticle?.listPriceCurrency || "EUR")}</span>` : ""}

                    <span class="node-article-price">

                        ${formatQuantity(quantity)} x
                        ${formatCurrency(unitPrice)}
                        =
                        ${formatCurrency(total)}

                    </span>

                </div>

                <div class="node-article-name">

                    ${fullArticle?.manufacturerType ?? ""}

                </div>

                ${renderProjectNodeLabels(articleLabels, "node-article-labels")}

            </div>

            ${renderNodeRequirementBadges(fullArticle, quantity, nodeArticle)}

            ${renderArticleInfoButton()}

            <div class="node-article-menu">

                <button
                    class="node-article-menu-button"
                    type="button"
                    title="${i18n.t("project.positionMenu")}"
                    aria-label="${i18n.t("project.openPositionMenu")}"
                >
                    ⋮
                </button>

                <div class="node-article-menu-options">

                    <button
                        type="button"
                        data-action="article-info"
                    >
                        ${i18n.t("project.openArticleInfo")}
                    </button>

                    <button
                        type="button"
                        data-action="properties"
                    >
                        ${i18n.t("project.properties")}
                    </button>

                    <button
                        type="button"
                        data-action="labels"
                    >
                        ${i18n.t("project.editLabels")}
                    </button>

                    ${renderProjectLabelTemplateSubmenu()}

                    <button
                        type="button"
                        data-action="replace-article-number"
                    >
                        ${i18n.t("project.replaceArticleNumber")}
                    </button>

                    <button
                        type="button"
                        data-action="position-name"
                    >
                        ${i18n.t("project.positionName")}
                    </button>

                    <button
                        type="button"
                        data-action="duplicate"
                    >
                        ${i18n.t("project.duplicate")}
                    </button>

                    <button
                        type="button"
                        data-action="delete"
                    >
                        ${i18n.t("project.delete")}
                    </button>

                </div>

            </div>

        </div>

    `;

}

function getProjectArticleLabels(articleId) {
    return currentProjectArticleLabels.filter(label =>
        String(label.projectNodeArticleId) === String(articleId)
    );
}

function renderNodeGridVisBadge(
    article,
    quantity,
    nodeArticle
) {

    if (nodeArticle.isOptional || nodeArticle.isAlternative) return "";

    const itemsPerUnit = Number(article?.gridVisItems);
    const totalItems = itemsPerUnit * quantity;

    if (!Number.isFinite(totalItems) || totalItems <= 0) return "";

    const count = formatQuantity(totalItems);
    const label = `${i18n.t("project.gridVisItems")}: ${count}`;

    return `
        <span
            class="node-article-gridvis-badge"
            role="img"
            aria-label="${label}"
            title="${label}"
        >${count}</span>
    `;

}

function renderNodeCommissioningBadge(
    article,
    quantity,
    nodeArticle
) {

    if (nodeArticle.isOptional || nodeArticle.isAlternative) return "";

    const commissioningType =
        getCommissioningType(
            article
        );

    if (commissioningType === null) return "";

    const label =
        `${i18n.t("project.commissioningType")} ${commissioningType}: `
        + `${formatQuantity(quantity)} ${i18n.t("project.commissioning")}`;

    return `
        <span
            class="node-article-commissioning-badge"
            role="img"
            aria-label="${label}"
            title="${label}"
        ><span>${commissioningType}</span></span>
    `;

}

function renderNodeRequirementBadges(
    article,
    quantity,
    nodeArticle
) {

    const badges = [
        renderNodeGridVisBadge(article, quantity, nodeArticle),
        renderNodeCommissioningBadge(article, quantity, nodeArticle)
    ]
        .filter(Boolean)
        .join("");

    if (!badges) return "";

    return `
        <div class="node-article-requirement-badges">
            ${badges}
        </div>
    `;

}

function compareNodeArticleOrder(
    firstArticle,
    secondArticle
) {

    const firstSortOrder =
        Number.isFinite(
            Number(firstArticle.sortOrder)
        )
            ? Number(firstArticle.sortOrder)
            : Number(firstArticle.id);

    const secondSortOrder =
        Number.isFinite(
            Number(secondArticle.sortOrder)
        )
            ? Number(secondArticle.sortOrder)
            : Number(secondArticle.id);

    return firstSortOrder - secondSortOrder;

}

function calculateNodeTotals(
    nodes,
    nodeArticles,
    articles
) {

    const articleByNumber =
        new Map(
            articles.map(article => [
                String(article.articleNumber),
                article
            ])
        );

    const childNodesByParent =
        new Map();

    nodes.forEach(node => {

        const key =
            String(node.parentId);

        if (!childNodesByParent.has(key)) {

            childNodesByParent.set(
                key,
                []
            );

        }

        childNodesByParent
            .get(key)
            .push(node);

    });

    const nodeArticlesByNode =
        new Map();

    nodeArticles.forEach(nodeArticle => {

        const key =
            String(nodeArticle.projectNodeId);

        if (!nodeArticlesByNode.has(key)) {

            nodeArticlesByNode.set(
                key,
                []
            );

        }

        nodeArticlesByNode
            .get(key)
            .push(nodeArticle);

    });

    const totals =
        new Map();

    const calculateNodeTotal =
        node => {

            const nodeId =
                String(node.id);

            const ownTotal =
                (
                    nodeArticlesByNode.get(nodeId)
                    ||
                    []
                ).reduce(
                    (sum, nodeArticle) => {

                        const article =
                            articleByNumber.get(
                                String(nodeArticle.articleNumber)
                            );

                        return sum
                            +
                            getNodeArticleTotal(
                                nodeArticle,
                                article
                            );

                    },
                    0
                );

            const childTotal =
                (
                    childNodesByParent.get(nodeId)
                    ||
                    []
                ).reduce(
                    (sum, childNode) =>
                        sum
                        +
                        calculateNodeTotal(childNode),
                    0
                );

            const total =
                ownTotal
                +
                childTotal;

            totals.set(
                nodeId,
                total
            );

            return total;

        };

    nodes
        .filter(node =>
            node.parentId === null
        )
        .forEach(calculateNodeTotal);

    return totals;

}

function calculateProjectTotals(
    nodes,
    nodeArticles,
    articles,
    customer,
    project = {}
) {

    const projectNodeIds =
        new Set(
            nodes.map(node =>
                String(node.id)
            )
        );

    const articleByNumber =
        new Map(
            articles.map(article => [
                String(article.articleNumber),
                article
            ])
        );

    const totals =
        nodeArticles
            .filter(nodeArticle =>
                projectNodeIds.has(
                    String(nodeArticle.projectNodeId)
                )
            )
            .reduce(
                (totals, nodeArticle) => {

                    const article =
                        articleByNumber.get(
                            String(nodeArticle.articleNumber)
                        );

                    const quantity =
                        Number(nodeArticle.quantity)
                        ||
                        1;

                    const listUnitPrice =
                        getArticleUnitPrice(article);

                    const discountPercent =
                        getArticleDiscountPercent(
                            article,
                            customer,
                            nodeArticle
                        );

                    const specialPrice = getSpecialPrice(
                        nodeArticle.specialPrice
                    );
                    const positionPricing =
                        calculateProjectPositionPricing({
                            listPrice: listUnitPrice,
                            quantity,
                            customerDiscountPercent: discountPercent,
                            projectDiscountPercent: project?.projectDiscount,
                            specialPrice
                        });
                    const listTotal = positionPricing.listTotal;
                    const discountedTotal = positionPricing.discountedTotal;

                    if (nodeArticle.isOptional) {
                        totals.optionalListTotal += listTotal;
                        totals.optionalDiscountedTotal += discountedTotal;
                        totals.optionalProjectDiscountableTotal +=
                            positionPricing.projectDiscountableTotal;

                        return totals;

                    }

                    if (nodeArticle.isAlternative) {
                        totals.alternativeListTotal += listTotal;
                        totals.alternativeDiscountedTotal += discountedTotal;
                        totals.alternativeProjectDiscountableTotal +=
                            positionPricing.projectDiscountableTotal;

                        return totals;

                    }

                    const commissioningType =
                        getCommissioningType(
                            article
                        );

                    if (commissioningType !== null) {
                        totals.commissioningCount += quantity;
                        totals.commissioningCounts[commissioningType] += quantity;
                    }

                    if (
                        article?.gridVisItems === null
                        || article?.gridVisItems === undefined
                    ) {
                        totals.gridVisUncheckedPositions += 1;
                    } else {
                        totals.gridVisItems +=
                            Number(article.gridVisItems) * quantity;
                    }

                    totals.listPrice +=
                        listTotal;

                    totals.discount +=
                        positionPricing.discountTotal;

                    totals.discountedPrice +=
                        discountedTotal;

                    totals.projectDiscountablePrice +=
                        positionPricing.projectDiscountableTotal;

                    return totals;

                },
                {
                    listPrice: 0,
                    discount: 0,
                    projectDiscount: 0,
                    discountedPrice: 0,
                    optionalListTotal: 0,
                    optionalDiscountedTotal: 0,
                    optionalProjectDiscountableTotal: 0,
                    alternativeListTotal: 0,
                    alternativeDiscountedTotal: 0,
                    alternativeProjectDiscountableTotal: 0,
                    projectDiscountablePrice: 0,
                    gridVisItems: 0,
                    gridVisUncheckedPositions: 0,
                    commissioningCount: 0,
                    commissioningCounts: {
                        1: 0,
                        2: 0,
                        3: 0,
                        4: 0,
                        5: 0
                    }
                }
            );

    const projectDiscountPercent =
        normalizeDiscountPercent(
            project?.projectDiscount
        );

    totals.projectDiscount =
        totals.projectDiscountablePrice
        *
        (projectDiscountPercent / 100);

    totals.discountedPrice -=
        totals.projectDiscount;

    totals.optionalDiscountedTotal -=
        totals.optionalProjectDiscountableTotal
        *
        (projectDiscountPercent / 100);

    totals.alternativeDiscountedTotal -=
        totals.alternativeProjectDiscountableTotal
        *
        (projectDiscountPercent / 100);

    return totals;

}

function renderProjectPriceSummary(
    totals
) {

    const showDiscountedPrices =
        currentStructurePriceMode === "discounted";

    const optionalTotal = showDiscountedPrices
        ? totals.optionalDiscountedTotal
        : totals.optionalListTotal;

    const alternativeTotal = showDiscountedPrices
        ? totals.alternativeDiscountedTotal
        : totals.alternativeListTotal;

    const commissioningTypes = [1, 2, 3, 4, 5];

    return `

        <div class="project-price-summary-row project-price-summary-money-row">

            <div class="project-price-summary-item">

                <span>
                    ${i18n.t("project.listPrice")}
                </span>

                <strong>
                    ${formatCurrency(totals.listPrice)}
                </strong>

            </div>

            <div class="project-price-summary-item">

                <span>
                    ${i18n.t("project.discount")}
                </span>

                <strong>
                    ${formatCurrency(totals.discount)}
                </strong>

            </div>

            <div class="project-price-summary-item">

                <span>
                    ${i18n.t("project.projectDiscount")}
                </span>

                <strong>
                    ${formatCurrency(totals.projectDiscount ?? 0)}
                </strong>

            </div>

            <div class="project-price-summary-item project-price-summary-total">

                <span>
                    ${i18n.t("project.discountedPrice")}
                </span>

                <strong>
                    ${formatCurrency(totals.discountedPrice)}
                </strong>

            </div>

            <div class="project-price-summary-item project-price-summary-special">

                <span>
                    ${i18n.t("project.optionalTotal")}
                </span>

                <strong>
                    ${formatCurrency(optionalTotal ?? 0)}
                </strong>

            </div>

            <div class="project-price-summary-item project-price-summary-special">

                <span>
                    ${i18n.t("project.alternativeTotal")}
                </span>

                <strong>
                    ${formatCurrency(alternativeTotal ?? 0)}
                </strong>

            </div>

        </div>

        <div class="project-price-summary-row project-price-summary-requirements-row">

            <div class="project-price-summary-item project-price-summary-special project-gridvis-summary">

                <span class="project-gridvis-summary-label">
                    <span>${i18n.t("project.required")}</span>
                    <span>${i18n.t("project.gridVisItems")}</span>
                </span>

                <strong>
                    ${formatQuantity(totals.gridVisItems ?? 0)}
                    ${totals.gridVisUncheckedPositions
                        ? ` + ${totals.gridVisUncheckedPositions} ${i18n.t("project.gridVisUnchecked")}`
                        : ""}
                </strong>

            </div>

            <div class="project-price-summary-item project-price-summary-special project-commissioning-summary">

                <span class="project-gridvis-summary-label">
                    <span>${i18n.t("project.required")}</span>
                    <span>${i18n.t("project.commissioning")}</span>
                </span>

                <div class="project-commissioning-counts">
                    ${commissioningTypes
                        .map(type => `
                            <span class="project-commissioning-count">
                                <span class="project-commissioning-count-label">
                                    ${i18n.t("project.type")} ${type}
                                </span>
                                <strong>
                                    ${formatQuantity(totals.commissioningCounts?.[type] ?? 0)}
                                </strong>
                            </span>
                        `)
                        .join("")}
                </div>

            </div>

        </div>

    `;

}

function updateProjectPriceSummary() {

    const summary =
        document.getElementById(
            "project-price-summary"
        );

    if (!summary) {

        return;

    }

    summary.innerHTML =
        renderProjectPriceSummary(
            calculateProjectTotals(
                currentNodes,
                currentNodeArticles,
                currentArticles,
                currentProjectCustomer,
                currentProject
            )
        );

}

function getArticleDiscountPercent(
    article = {},
    customer = {},
    nodeArticle = null
) {

    const specialDiscount =
        getSpecialDiscountPercent(
            nodeArticle?.specialDiscount
        );

    if (specialDiscount !== null) {

        return specialDiscount;

    }

    const discountGroup =
        String(article?.discountGroup ?? "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "");

    const discountKey =
        discountGroup.match(/^pg\d+$/)
            ? discountGroup
            : `pg${discountGroup.match(/\d+/)?.[0] ?? ""}`;

    const discount =
        Number(customer?.[discountKey]);

    return Number.isFinite(discount)
        ? Math.min(
            Math.max(discount, 0),
            100
        )
        : 0;

}

function getSpecialDiscountPercent(
    value
) {

    if (value === null || value === undefined || String(value).trim() === "") {

        return null;

    }

    const discount =
        Number(
            String(value).trim().replace(",", ".")
        );

    return Number.isFinite(discount)
        ? normalizeDiscountPercent(discount)
        : null;

}

function getSpecialPrice(
    value
) {

    if (value === null || value === undefined || String(value).trim() === "") {

        return null;

    }

    const price =
        Number(
            String(value).trim().replace(",", ".")
        );

    return Number.isFinite(price) && price >= 0
        ? price
        : null;

}

function normalizeDiscountPercent(
    value
) {

    const discount =
        Number(value);

    return Number.isFinite(discount)
        ? Math.min(
            Math.max(discount, 0),
            100
        )
        : 0;

}

function getNodeArticleTotal(
    nodeArticle,
    article
) {

    if (nodeArticle.isOptional || nodeArticle.isAlternative) {

        return 0;

    }

    return getStructureArticleUnitPrice(article, nodeArticle)
        *
        (Number(nodeArticle.quantity) || 1);

}

function getStructureArticleUnitPrice(
    article,
    nodeArticle = null
) {
    const listPrice =
        getArticleUnitPrice(article);

    return calculateStructureUnitPrice({
        listPrice,
        customerDiscountPercent:
            getArticleDiscountPercent(
                article,
                currentProjectCustomer,
                nodeArticle
            ),
        projectDiscountPercent:
            currentProject?.projectDiscount,
        specialPrice:
            getSpecialPrice(nodeArticle?.specialPrice),
        priceMode:
            currentStructurePriceMode
    });
}

function getArticleUnitPrice(
    article = {}
) {

    const price =
        Number(article.listPrice);

    return Number.isFinite(price)
        ? price
        : 0;

}

function formatCurrency(
    value
) {

    return `${Number(value || 0).toLocaleString("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })} €`;

}

function formatQuantity(
    value
) {

    return Number(value ?? 1).toLocaleString("de-DE", {
        maximumFractionDigits: 2
    });

}

function updateProjectNodeTotals() {

    const totals =
        calculateNodeTotals(
            currentNodes,
            currentNodeArticles,
            currentArticles
        );

    document
        .querySelectorAll(
            ".project-node"
        )
        .forEach(node => {

            const total =
                totals.get(
                    String(node.dataset.id)
                )
                ??
                0;

            const totalElement =
                node.querySelector(
                    ".project-node-total"
                );

            if (totalElement) {

                totalElement.textContent =
                    `(${formatCurrency(total)})`;

            }

        });

    updateProjectPriceSummary();

}

function getCurrentArticleByNumber(
    articleNumber
) {

    return currentArticles.find(
        article =>
            String(article.articleNumber)
            ===
            String(articleNumber)
    );

}

function upsertCurrentNodeArticle(
    nodeArticle
) {

    const index =
        currentNodeArticles.findIndex(
            item =>
                String(item.id)
                ===
                String(nodeArticle.id)
        );

    if (index === -1) {

        currentNodeArticles.unshift(
            nodeArticle
        );

        return;

    }

    currentNodeArticles[index] =
        nodeArticle;

}

function removeCurrentNodeArticle(
    positionId
) {

    currentNodeArticles =
        currentNodeArticles.filter(
            nodeArticle =>
                String(nodeArticle.id)
                !==
                String(positionId)
        );

}

function updateCurrentNode(
    updatedNode
) {

    const index =
        currentNodes.findIndex(
            node =>
                String(node.id)
                ===
                String(updatedNode.id)
        );

    if (index !== -1) {

        currentNodes[index] =
            updatedNode;

    }

    updateProjectNodeIconColor(
        updatedNode
    );

}

function openProjectModal({
    title,
    label,
    type = "text",
    value = "",
    min,
    step
}) {

    return new Promise(resolve => {

        const modal =
            document.createElement(
                "div"
            );

        modal.className =
            "project-modal-backdrop";

        modal.innerHTML = `

            <form class="project-modal">

                <h3>
                    ${title}
                </h3>

                <label>
                    ${label}
                </label>

                <input
                    class="project-modal-input"
                    type="${type}"
                    value="${escapeAttribute(value)}"
                    ${min !== undefined ? `min="${min}"` : ""}
                    ${step !== undefined ? `step="${step}"` : ""}
                >

                <div class="project-modal-actions">

                    <button
                        type="button"
                        data-action="cancel"
                    >
                        ${i18n.t("project.cancel")}
                    </button>

                    <button
                        type="submit"
                    >
                        ${i18n.t("project.save")}
                    </button>

                </div>

            </form>

        `;

        const close =
            result => {

                modal.remove();

                resolve(
                    result
                );

            };

        modal.addEventListener(
            "mousedown",
            event => {

                if (event.target === modal) {

                    close(null);

                }

            }
        );

        modal
            .querySelector(
                "[data-action=\"cancel\"]"
            )
            .addEventListener(
                "click",
                () => close(null)
            );

        modal
            .querySelector(
                "form"
            )
            .addEventListener(
                "submit",
                event => {

                    event.preventDefault();

                    close(
                        modal.querySelector(
                            ".project-modal-input"
                        ).value
                    );

                }
            );

        document.body.appendChild(
            modal
        );

        modal
            .querySelector(
                ".project-modal-input"
            )
            .select();

    });

}

function openArticleReplacementModal({
    currentArticleNumber = ""
}) {

    return new Promise(resolve => {

        const modal =
            document.createElement(
                "div"
            );

        modal.className =
            "project-modal-backdrop";

        modal.innerHTML = `

            <form class="project-modal project-article-replacement-modal">

                <h3>
                    ${escapeHtml(i18n.t("project.replaceArticleNumber"))}
                </h3>

                <label for="project-article-replacement-search">
                    ${escapeHtml(i18n.t("project.articleSearchLabel"))}
                </label>

                <input
                    id="project-article-replacement-search"
                    class="project-modal-input project-article-replacement-input"
                    type="search"
                    value="${escapeAttribute(currentArticleNumber)}"
                    placeholder="${escapeAttribute(i18n.t("project.articleSearchPlaceholder"))}"
                    autocomplete="off"
                >

                <div
                    class="project-article-replacement-results"
                    role="listbox"
                    aria-label="${escapeAttribute(i18n.t("project.articleSearchLabel"))}"
                ></div>

                <p
                    class="project-article-replacement-error"
                    role="alert"
                ></p>

                <div class="project-modal-actions">

                    <button
                        type="button"
                        data-action="cancel"
                    >
                        ${escapeHtml(i18n.t("project.cancel"))}
                    </button>

                    <button
                        type="submit"
                    >
                        ${escapeHtml(i18n.t("project.save"))}
                    </button>

                </div>

            </form>

        `;

        const form = modal.querySelector("form");
        const input = modal.querySelector(
            ".project-article-replacement-input"
        );
        const results = modal.querySelector(
            ".project-article-replacement-results"
        );
        const error = modal.querySelector(
            ".project-article-replacement-error"
        );
        let selectedArticleNumber = null;

        const close = result => {

            modal.remove();
            resolve(result);

        };

        const renderResults = query => {

            const matches =
                getArticleReplacementMatches(
                    query
                );

            results.innerHTML = matches.length
                ? matches.map(article => `

                    <button
                        class="project-article-replacement-result${
                            String(article.articleNumber)
                            ===
                            String(selectedArticleNumber)
                                ? " selected"
                                : ""
                        }"
                        type="button"
                        role="option"
                        aria-selected="${
                            String(article.articleNumber)
                            ===
                            String(selectedArticleNumber)
                        }"
                        data-article-number="${escapeAttribute(article.articleNumber)}"
                    >
                        <img
                            src="${escapeAttribute(getArticleIcon(article))}"
                            alt=""
                        >
                        <span>
                            <strong>${escapeHtml(article.articleNumber)}</strong>
                            <span>${escapeHtml(article.manufacturerType)}</span>
                            ${article.description ? `
                                <small>${escapeHtml(article.description)}</small>
                            ` : ""}
                        </span>
                    </button>

                `).join("")
                : `<p class="project-article-replacement-empty">
                    ${escapeHtml(i18n.t("project.articleSearchNoResults"))}
                </p>`;

        };

        modal.addEventListener(
            "mousedown",
            event => {

                if (event.target === modal) {

                    close(null);

                }

            }
        );

        modal.querySelector(
            "[data-action=\"cancel\"]"
        ).addEventListener(
            "click",
            () => close(null)
        );

        input.addEventListener(
            "input",
            () => {

                selectedArticleNumber = null;
                error.textContent = "";
                renderResults(input.value);

            }
        );

        results.addEventListener(
            "click",
            event => {

                const result = event.target.closest(
                    ".project-article-replacement-result"
                );

                if (!result) {

                    return;

                }

                selectedArticleNumber =
                    result.dataset.articleNumber;
                input.value =
                    selectedArticleNumber;
                error.textContent = "";
                renderResults(input.value);
                input.focus();

            }
        );

        form.addEventListener(
            "submit",
            event => {

                event.preventDefault();

                const query =
                    input.value.trim();
                const exactMatch =
                    currentArticles.find(article =>
                        String(article.articleNumber)
                            .trim()
                            .toLowerCase()
                        ===
                        query.toLowerCase()
                    );

                if (!exactMatch) {

                    error.textContent =
                        i18n.t("project.articleSearchSelect");
                    return;

                }

                close(
                    String(exactMatch.articleNumber)
                );

            }
        );

        modal.addEventListener(
            "keydown",
            event => {

                if (event.key === "Escape") {

                    close(null);

                }

            }
        );

        document.body.appendChild(modal);
        selectedArticleNumber =
            String(currentArticleNumber ?? "");
        renderResults(input.value);
        input.focus();
        input.select();

    });

}

function getArticleReplacementMatches(
    query
) {

    const normalizedQuery =
        normalizeSearchText(query);

    return currentArticles
        .map((article, index) => {

            const articleNumber =
                normalizeSearchText(article.articleNumber);
            const manufacturerType =
                normalizeSearchText(article.manufacturerType);
            const description =
                normalizeSearchText(article.description);
            const allArticleData =
                getArticleSearchText(article, true);
            let rank = normalizedQuery
                ? Number.POSITIVE_INFINITY
                : 10;

            if (!normalizedQuery) {

                rank = 10;

            } else if (articleNumber === normalizedQuery) {

                rank = 0;

            } else if (articleNumber.startsWith(normalizedQuery)) {

                rank = 1;

            } else if (articleNumber.includes(normalizedQuery)) {

                rank = 2;

            } else if (manufacturerType.includes(normalizedQuery)) {

                rank = 3;

            } else if (description.includes(normalizedQuery)) {

                rank = 4;

            } else if (allArticleData.includes(normalizedQuery)) {

                rank = 5;

            }

            return {
                article,
                rank,
                index
            };

        })
        .filter(item => Number.isFinite(item.rank))
        .sort((first, second) =>
            first.rank - second.rank
            ||
            first.index - second.index
        )
        .slice(0, 40)
        .map(item => item.article);

}

function isValidProjectOverviewColor(
    value
) {

    return /^#[0-9a-f]{6}$/i.test(
        String(value ?? "")
    );

}

function getProjectNodeColorInputValue(
    node
) {

    return isValidProjectOverviewColor(node.overviewColor)
        ? String(node.overviewColor).toLowerCase()
        : "#4f7191";

}

function renderProjectNodeOverviewColorField(
    node
) {

    const hasCustomColor =
        isValidProjectOverviewColor(node.overviewColor);

    return `
        <fieldset>
            <legend>${i18n.t("project.overviewColor")}</legend>
            <div class="project-node-overview-color-control">
                <input
                    type="hidden"
                    name="overviewColor"
                    value="${hasCustomColor ? escapeAttribute(String(node.overviewColor).toLowerCase()) : ""}"
                >
                <input
                    type="color"
                    data-role="overview-color-picker"
                    value="${getProjectNodeColorInputValue(node)}"
                    aria-label="${i18n.t("project.chooseOverviewColor")}"
                >
                <input
                    type="text"
                    class="project-node-overview-color-hex"
                    data-role="overview-color-hex"
                    value="${hasCustomColor ? escapeAttribute(String(node.overviewColor).toLowerCase()) : getProjectNodeColorInputValue(node)}"
                    maxlength="7"
                    spellcheck="false"
                    inputmode="text"
                    aria-label="${i18n.t("project.overviewColorHex")}"
                >
                <button
                    type="button"
                    data-action="clear-overview-color"
                >
                    ${i18n.t("project.useDefaultOverviewColor")}
                </button>
            </div>
            <p class="project-properties-hint">
                ${i18n.t("project.overviewColorHint")}
            </p>
        </fieldset>
    `;

}

function registerProjectNodeOverviewColorField(
    modal,
    node
) {

    const picker =
        modal.querySelector(
            "[data-role=\"overview-color-picker\"]"
        );
    const hidden =
        modal.querySelector(
            "[name=\"overviewColor\"]"
        );
    const clearButton =
        modal.querySelector(
            "[data-action=\"clear-overview-color\"]"
        );
    const hexInput =
        modal.querySelector(
            "[data-role=\"overview-color-hex\"]"
        );
    const defaultColor =
        getProjectNodeColorInputValue({
            type: node.type
        });
    const syncFromHex =
        () => {
            const value = String(hexInput?.value ?? "").trim();
            const normalized =
                value && !value.startsWith("#")
                    ? `#${value}`
                    : value;

            if (!isValidProjectOverviewColor(normalized)) {
                if (hexInput) {
                    hexInput.value = picker?.value ?? defaultColor;
                }
                return;
            }

            if (picker) {
                picker.value = normalized.toLowerCase();
            }
            if (hidden) {
                hidden.value = normalized.toLowerCase();
            }
            if (hexInput) {
                hexInput.value = normalized.toLowerCase();
            }
        };

    picker?.addEventListener(
        "input",
        () => {
            if (hidden) {
                hidden.value = picker.value;
            }
            if (hexInput) {
                hexInput.value = picker.value.toLowerCase();
            }
        }
    );

    hexInput?.addEventListener(
        "change",
        syncFromHex
    );
    hexInput?.addEventListener(
        "blur",
        syncFromHex
    );
    hexInput?.addEventListener(
        "focus",
        () => hexInput.select()
    );
    hexInput?.addEventListener(
        "paste",
        () => setTimeout(syncFromHex, 0)
    );

    clearButton?.addEventListener(
        "click",
        () => {
            if (hidden) {
                hidden.value = "";
            }
            if (picker) {
                picker.value = defaultColor;
            }
            if (hexInput) {
                hexInput.value = defaultColor;
            }
        }
    );

}

function openProjectNodeColorModal(
    node
) {

    return new Promise(resolve => {

        const modal =
            document.createElement("div");

        modal.className =
            "project-modal-backdrop";

        modal.innerHTML = `
            <form class="project-modal project-properties-modal">
                <h3>${i18n.t("project.properties")}</h3>
                ${renderProjectNodeOverviewColorField(node)}
                <div class="project-modal-actions">
                    <button type="button" data-action="cancel">
                        ${i18n.t("project.cancel")}
                    </button>
                    <button type="submit">
                        ${i18n.t("project.save")}
                    </button>
                </div>
            </form>
        `;

        const close = result => {
            modal.remove();
            resolve(result);
        };

        registerProjectNodeOverviewColorField(
            modal,
            node
        );

        modal.addEventListener(
            "mousedown",
            event => {
                if (event.target === modal) {
                    close(null);
                }
            }
        );
        modal.querySelector(
            "[data-action=\"cancel\"]"
        )?.addEventListener(
            "click",
            () => close(null)
        );
        modal.querySelector("form")?.addEventListener(
            "submit",
            event => {
                event.preventDefault();
                const formData = new FormData(event.currentTarget);
                close({
                    overviewColor:
                        String(formData.get("overviewColor") || "")
                });
            }
        );

        document.body.appendChild(modal);
        const hexInput = modal.querySelector(
            "[data-role=\"overview-color-hex\"]"
        );
        hexInput?.focus();
        hexInput?.select();

    });

}

function openMeterPropertiesModal(
    node
) {

    return new Promise(resolve => {

        const modal =
            document.createElement("div");

        modal.className =
            "project-modal-backdrop";

        const options =
            (selectedValue, values) =>
                values.map(value => `
                    <option
                        value="${escapeAttribute(value)}"
                        ${value === selectedValue ? "selected" : ""}
                    >${value || "Bitte auswählen"}</option>
                `).join("");

        const automaticDeviceDesignation =
            getAutomaticMeterDeviceDesignation(node.id);
        const automaticLocation =
            getAutomaticMeterLocation(node.id);

        modal.innerHTML = `
            <form class="project-modal project-properties-modal">
                <h3>${i18n.t("project.properties")}</h3>

                <fieldset>
                    <legend>${i18n.t("project.dataCollectionPlan")}</legend>

                    <label>
                        ${i18n.t("project.physicalQuantity")}
                        <input
                            name="physicalQuantity"
                            value="${escapeAttribute(node.physicalQuantity || "kWh") }"
                        >
                    </label>

                    <label>
                        ${i18n.t("project.deviceDesignation")}
                        <input
                            name="deviceDesignation"
                            value="${escapeAttribute(node.deviceDesignation || automaticDeviceDesignation)}"
                            placeholder="${escapeAttribute(automaticDeviceDesignation)}"
                        >
                    </label>

                    <label>
                        ${i18n.t("project.dataCollectionLocation")}
                        <input
                            name="dataCollectionLocation"
                            value="${escapeAttribute(node.dataCollectionLocation || automaticLocation)}"
                            placeholder="${escapeAttribute(automaticLocation)}"
                        >
                    </label>

                    <label>
                        ${i18n.t("project.fundingObject")}
                        <select name="fundingObject">
                            ${options(node.fundingObject || "", ["", "Ja", "Nein"])}
                        </select>
                    </label>

                    <label>
                        ${i18n.t("project.responsibility")}
                        <input
                            name="responsibility"
                            value="${escapeAttribute(node.responsibility || "") }"
                        >
                    </label>

                    <label>
                        ${i18n.t("project.collectionFrequency")}
                        <input
                            name="collectionFrequency"
                            value="${escapeAttribute(node.collectionFrequency || "") }"
                            placeholder="z. B. Viertelstündlich"
                        >
                    </label>

                    <label>
                        ${i18n.t("project.thirdPartyQuantity")}
                        <select name="thirdPartyQuantity">
                            ${options(node.thirdPartyQuantity || "", ["", "Ja", "Nein"])}
                        </select>
                    </label>
                </fieldset>

                ${renderProjectNodeOverviewColorField(node)}

                <div class="project-modal-actions">
                    <button type="button" data-action="cancel">
                        ${i18n.t("project.cancel")}
                    </button>
                    <button type="submit">
                        ${i18n.t("project.save")}
                    </button>
                </div>
            </form>
        `;

        const close = result => {

            modal.remove();
            resolve(result);

        };

        modal.addEventListener("mousedown", event => {

            if (event.target === modal) {

                close(null);

            }

        });

        modal.querySelector("[data-action=\"cancel\"]")
            .addEventListener("click", () => close(null));

        modal.querySelector("form")
            .addEventListener("submit", event => {

                event.preventDefault();

                const formData =
                    new FormData(event.currentTarget);

                const enteredLocation =
                    String(formData.get("dataCollectionLocation") || "").trim();

                close({
                    physicalQuantity: String(formData.get("physicalQuantity") || "kWh").trim() || "kWh",
                    deviceDesignation: String(formData.get("deviceDesignation") || "").trim(),
                    dataCollectionLocation:
                        enteredLocation === automaticLocation
                            ? ""
                            : enteredLocation,
                    fundingObject: String(formData.get("fundingObject") || ""),
                    responsibility: String(formData.get("responsibility") || "").trim(),
                    collectionFrequency: String(formData.get("collectionFrequency") || "").trim(),
                    thirdPartyQuantity: String(formData.get("thirdPartyQuantity") || ""),
                    overviewColor: String(formData.get("overviewColor") || "")
                });

            });

        document.body.appendChild(modal);

        modal.querySelector("[name=\"physicalQuantity\"]").focus();

        registerProjectNodeOverviewColorField(
            modal,
            node
        );

    });

}

function getAutomaticMeterDeviceDesignation(
    nodeId
) {

    const designations =
        currentNodeArticles
            .filter(position =>
                String(position.projectNodeId) === String(nodeId)
            )
            .map(position => {

                const article =
                    getCurrentArticleByNumber(position.articleNumber);

                return article?.manufacturerType
                    || position.positionName
                    || position.articleNumber
                    || "";

            })
            .filter(Boolean);

    return designations.find(value => /UMG/i.test(value))
        || designations.find(value => /Modul/i.test(value))
        || "";

}

function getAutomaticMeterLocation(
    nodeId
) {

    const nodesById =
        new Map(
            currentNodes.map(node => [
                String(node.id),
                node
            ])
        );
    const path = [];
    const visited = new Set();
    let node =
        nodesById.get(String(nodeId));

    while (node && !visited.has(String(node.id))) {

        visited.add(String(node.id));
        path.unshift(node.name ?? "");
        node = node.parentId === null || node.parentId === undefined
            ? null
            : nodesById.get(String(node.parentId));

    }

    return path.filter(Boolean).join(" / ");

}

function openArticlePropertiesModal(
    nodeArticle
) {

    return new Promise(resolve => {

        const modal = document.createElement("div");
        modal.className = "project-modal-backdrop";
        modal.innerHTML = `
            <form class="project-modal project-properties-modal">
                <h3>${i18n.t("project.properties")}</h3>
                <fieldset>
                    <legend>${i18n.t("project.general")}</legend>
                    <label class="project-properties-checkbox">
                        <input
                            type="checkbox"
                            name="isOptional"
                            ${nodeArticle.isOptional ? "checked" : ""}
                        >
                        <span>${i18n.t("project.optional")}</span>
                    </label>
                    <label class="project-properties-checkbox">
                        <input
                            type="checkbox"
                            name="isAlternative"
                            ${nodeArticle.isAlternative ? "checked" : ""}
                        >
                        <span>${i18n.t("project.alternative")}</span>
                    </label>
                    <label class="project-special-discount-field">
                        ${i18n.t("project.specialDiscount")}
                        <div class="project-discount-input-wrapper project-special-discount-input-wrapper">
                            <input
                                type="number"
                                name="specialDiscount"
                                min="0"
                                max="100"
                                step="0.1"
                                value="${escapeAttribute(nodeArticle.specialDiscount ?? "") }"
                            >
                            <span>%</span>
                            <span
                                class="project-special-discount-preview"
                                aria-live="polite"
                            ></span>
                        </div>
                    </label>
                    <label class="project-special-price-field">
                        ${i18n.t("project.specialPrice")}
                        <div class="project-discount-input-wrapper project-special-price-input-wrapper">
                            <input
                                type="number"
                                name="specialPrice"
                                min="0"
                                step="0.01"
                                inputmode="decimal"
                                value="${escapeAttribute(nodeArticle.specialPrice ?? "") }"
                            >
                            <span>€</span>
                            <span
                                class="project-special-price-discount-preview"
                                aria-live="polite"
                            ></span>
                        </div>
                    </label>
                </fieldset>
                <p class="project-properties-hint">
                    ${i18n.t("project.optionalAlternativeHint")}
                </p>
                <p class="project-properties-hint">
                    ${i18n.t("project.specialDiscountHint")}
                </p>
                <p class="project-properties-hint">
                    ${i18n.t("project.specialPriceHint")}
                </p>
                <p class="project-properties-error" role="alert"></p>
                <div class="project-modal-actions">
                    <button type="button" data-action="cancel">${i18n.t("project.cancel")}</button>
                    <button type="submit">${i18n.t("project.save")}</button>
                </div>
            </form>
        `;

        const close = result => {
            modal.remove();
            resolve(result);
        };

        modal.addEventListener("mousedown", event => {
            if (event.target === modal) close(null);
        });
        modal.querySelector("[data-action=\"cancel\"]")
            .addEventListener("click", () => close(null));
        modal.querySelector("form").addEventListener("submit", event => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            const rawSpecialDiscount =
                String(formData.get("specialDiscount") ?? "").trim();
            const parsedSpecialDiscount =
                rawSpecialDiscount === ""
                    ? null
                    : Number(rawSpecialDiscount.replace(",", "."));
            const rawSpecialPrice =
                String(formData.get("specialPrice") ?? "").trim();
            const parsedSpecialPrice =
                rawSpecialPrice === ""
                    ? null
                    : Number(rawSpecialPrice.replace(",", "."));

            if (
                rawSpecialDiscount !== ""
                && (
                    !Number.isFinite(parsedSpecialDiscount)
                    || parsedSpecialDiscount < 0
                    || parsedSpecialDiscount > 100
                )
            ) {

                modal.querySelector(".project-properties-error").textContent =
                    i18n.t("project.specialDiscountValidation");

                return;

            }

            if (
                rawSpecialPrice !== ""
                && (
                    !Number.isFinite(parsedSpecialPrice)
                    || parsedSpecialPrice < 0
                )
            ) {

                modal.querySelector(".project-properties-error").textContent =
                    i18n.t("project.specialPriceValidation");

                return;

            }

            close({
                isOptional: formData.has("isOptional"),
                isAlternative: formData.has("isAlternative"),
                specialDiscount: parsedSpecialDiscount,
                specialPrice: parsedSpecialPrice
            });
        });

        document.body.appendChild(modal);

        const specialDiscountInput =
            modal.querySelector("[name=\"specialDiscount\"]");
        const specialPriceInput =
            modal.querySelector("[name=\"specialPrice\"]");
        const specialDiscountPreview =
            modal.querySelector(".project-special-discount-preview");
        const specialPriceDiscountPreview =
            modal.querySelector(".project-special-price-discount-preview");
        const article =
            getCurrentArticleByNumber(nodeArticle.articleNumber);

        const updateSpecialDiscountPreview = () => {
            const rawValue = String(specialDiscountInput.value ?? "").trim();
            const parsedValue =
                rawValue === ""
                    ? null
                    : Number(rawValue.replace(",", "."));
            const rawPrice = String(specialPriceInput.value ?? "").trim();
            const parsedPrice =
                rawPrice === ""
                    ? null
                    : Number(rawPrice.replace(",", "."));
            const listPrice = Number(article?.listPrice);

            if (
                !article
                || !Number.isFinite(listPrice)
                || (
                    parsedValue !== null
                    && (
                        !Number.isFinite(parsedValue)
                        || parsedValue < 0
                        || parsedValue > 100
                    )
                )
                || (
                    parsedPrice !== null
                    && (
                        !Number.isFinite(parsedPrice)
                        || parsedPrice < 0
                    )
                )
            ) {
                specialDiscountPreview.textContent = "";
                specialPriceDiscountPreview.textContent = "";
                return;
            }

            const customerDiscount =
                parsedValue === null
                    ? getArticleDiscountPercent(
                        article,
                        currentProjectCustomer
                    )
                    : parsedValue;
            const resultingPrice = calculateStructureUnitPrice({
                listPrice,
                customerDiscountPercent: customerDiscount,
                projectDiscountPercent: currentProject?.projectDiscount,
                specialPrice: parsedPrice,
                priceMode: "discounted"
            });
            const formattedPrice = formatArticleInfoPrice(
                resultingPrice,
                article.listPriceCurrency || "EUR"
            );

            specialDiscountPreview.textContent = formattedPrice
                ? `${i18n.t("project.resultingPrice")}: ${formattedPrice}`
                : "";
            const resultingDiscount =
                listPrice > 0
                && Number.isFinite(Number(resultingPrice))
                    ? (1 - (Number(resultingPrice) / listPrice)) * 100
                    : null;

            specialPriceDiscountPreview.textContent =
                resultingDiscount === null
                    ? ""
                    : `${i18n.t("project.resultingDiscount")}: ${formatQuantity(resultingDiscount)} %`;
        };

        specialDiscountInput.addEventListener(
            "input",
            updateSpecialDiscountPreview
        );
        specialPriceInput.addEventListener(
            "input",
            updateSpecialDiscountPreview
        );
        updateSpecialDiscountPreview();
        specialDiscountInput.focus();

    });

}

function escapeAttribute(
    value
) {

    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("\"", "&quot;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");

}

function getNodeIdKey(
    nodeId
) {

    return String(nodeId);

}

function isNodeCollapsed(
    nodeId
) {

    return collapsedNodes.has(
        getNodeIdKey(nodeId)
    );

}

function getCollapsedNodesStorageKey(
    projectId
) {

    return `projectBuilder.collapsedNodes.${projectId}`;

}

function loadCollapsedNodes(
    projectId
) {

    try {

        collapsedNodes =
            new Set(
                JSON.parse(
                    settings.getItem(
                        getCollapsedNodesStorageKey(
                            projectId
                        )
                    )
                    ||
                    "[]"
                ).map(String)
            );

    } catch (error) {

        collapsedNodes =
            new Set();

    }

}

function saveCollapsedNodes(
    projectId
) {

    settings.setItem(
        getCollapsedNodesStorageKey(
            projectId
        ),
        JSON.stringify(
            Array.from(
                collapsedNodes
            )
        )
    );

}

function getProjectDescriptionCollapsedStorageKey(
    projectId
) {

    return `${projectDescriptionCollapsedStorageKey}.${projectId}`;

}

function isProjectDescriptionOpen(
    projectId,
    project
) {

    const storedValue =
        settings.getItem(
            getProjectDescriptionCollapsedStorageKey(
                projectId
            )
        );

    if (storedValue === "true") {

        return false;

    }

    if (storedValue === "false") {

        return true;

    }

    return Boolean(
        project.description
    );

}

function registerProjectDescriptionPersistence(
    projectId
) {

    const descriptionDetails =
        document.querySelector(
            ".project-description-details"
        );

    if (!descriptionDetails) {

        return;

    }

    descriptionDetails.addEventListener(
        "toggle",
        () => {

            settings.setItem(
                getProjectDescriptionCollapsedStorageKey(
                    projectId
                ),
                descriptionDetails.open
                    ? "false"
                    : "true"
            );

        }
    );

}

function getAddNodeLabel(
    type
) {

    return i18n.t(
        `project.addNode.${type}`
    );

}

function generateNodeHandler(
    projectId
) {

    const registerRootNodeButton =
        ({
            buttonId,
            type,
            title,
            defaultName
        }) => {

            document
                .getElementById(
                    buttonId
                )
                .addEventListener(
                    "click",
                    async () => {

                        const name =
                            await openProjectModal({
                                title,
                                label: i18n.t("project.positionName"),
                                value: defaultName
                            });

                        if (name === null) {

                            return;

                        }

                        await createProjectNode({
                            projectId,
                            parentId: null,
                            type,
                            name:
                                name.trim()
                                ||
                                defaultName
                        });

                        await refreshProjectTree(
                            projectId
                        );

                    }
                );

        };

    registerRootNodeButton({
        buttonId: "add-building",
        type: "building",
        title: i18n.t("project.addBuilding"),
        defaultName: i18n.t("project.newBuilding")
    });

    registerRootNodeButton({
        buttonId: "add-general-position",
        type: "generalPosition",
        title: i18n.t("project.addGeneralPosition"),
        defaultName: i18n.t("project.newGeneralPosition")
    });

}


function registerNodeButtons(
    projectId
) {

    document
        .querySelectorAll(
            ".node-add"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                async () => {

                    const parentId =
                        button.dataset.id;

                    const parentType =
                        button.dataset.type;

                    const nextNodeType =
                        getNextNodeType(
                            parentType
                        );

                    if (!nextNodeType) {

                        return;

                    }

                    const newType =
                        nextNodeType.type;

                    const newName =
                        nextNodeType.name;

                    const name =
                        await openProjectModal({
                            title: getAddNodeLabel(
                                newType
                            ),
                            label: i18n.t("project.positionName"),
                            value: newName
                        });

                    if (name === null) {

                        return;

                    }

                    await createProjectNode({
                        projectId,
                        parentId,
                        type: newType,
                        name:
                            name.trim()
                            ||
                            newName
                    });

                    await refreshProjectTree(
                        projectId
                    );

                }
            );

        });

}

async function createProjectNode({
    projectId,
    parentId,
    type,
    name
}) {

    const response =
        await fetch(

            "/api/projectNodes",

            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    projectId,
                    parentId,
                    type,
                    name

                })

            }

        );

    return await response.json();

}

// Autosave
let saveTimeout;

function generateHandler(
    projectId
) {

    const inputs =
        document.querySelectorAll(
            "input, textarea, select"
        );

    inputs.forEach(input => {

        if (input.id === "project-discount") {

            input.addEventListener(
                "keydown",
                event => {

                    if (
                        event.key !== "ArrowUp"
                        &&
                        event.key !== "ArrowDown"
                    ) {

                        return;

                    }

                    event.preventDefault();

                    const currentValue =
                        Number(input.value);

                    const nextValue =
                        event.key === "ArrowUp"
                            ? Math.ceil(
                                Number.isFinite(currentValue)
                                    ? currentValue
                                    : 0
                            )
                            : Math.floor(
                                Number.isFinite(currentValue)
                                    ? currentValue
                                    : 0
                            );

                    const adjustedValue =
                        event.key === "ArrowUp"
                            && nextValue === currentValue
                                ? nextValue + 1
                                : event.key === "ArrowDown"
                                    && nextValue === currentValue
                                        ? nextValue - 1
                                        : nextValue;

                    input.value =
                        Math.min(
                            Math.max(adjustedValue, 0),
                            100
                        );

                    input.dispatchEvent(
                        new Event(
                            "input",
                            {
                                bubbles: true
                            }
                        )
                    );

                }
            );

        }

        input.addEventListener(
            "input",
            () => {

                if (input.id === "project-customer-process-number") {
                    clearTimeout(saveTimeout);
                    return;
                }

                if (input.id === "project-discount") {

                    if (Number(input.value) > 100) {

                        input.value = 100;

                    }

                    if (Number(input.value) < 0) {

                        input.value = 0;

                    }

                    currentProject = {
                        ...(currentProject ?? {}),
                        projectDiscount:
                            input.value
                    };

                    updateProjectStructurePrices();

                }

                if (input.id === "project-article-search-all") {
                    currentProject = {
                        ...(currentProject ?? {}),
                        searchAllArticleData: input.checked ? 1 : 0
                    };
                }

                clearTimeout(
                    saveTimeout
                );

                const projectFormData =
                    getProjectFormData();

                saveTimeout =
                    setTimeout(
                        () => saveProject(
                            projectId,
                            projectFormData
                        ),
                        500
                    );

            }
        );

        if (input.id === "project-article-search-all") {
            input.addEventListener(
                "change",
                () => {
                    clearTimeout(saveTimeout);
                    saveProject(projectId, getProjectFormData());
                }
            );
        }

    });

    const customerSelect =
        document.getElementById(
            "project-customer"
        );

    customerSelect?.addEventListener(
        "change",
        async () => {

            clearTimeout(
                saveTimeout
            );

            if (String(customerSelect.value) !== String(currentProject?.customerId ?? "")) {
                currentProject = {
                    ...(currentProject ?? {}),
                    salesforceCaseId: null,
                    customerProcessNumber: ""
                };
                const processInput = document.getElementById(
                    "project-customer-process-number"
                );
                if (processInput) processInput.value = "";
            }

            await saveProject(
                projectId
            );

            currentProjectCustomer =
                await loadProjectCustomer(
                    customerSelect.value
                );

            updateProjectStructurePrices();

        }
    );

}

function registerProjectExport(
    projectId
) {

    const exportButton =
        document.getElementById(
            "export-project-excel"
        );

    if (!exportButton) {

        return;

    }

    exportButton.addEventListener(
        "click",
        async () => {

            clearTimeout(
                saveTimeout
            );

            await saveProject(
                projectId
            );

            window.location.href =
                `/api/projects/${projectId}/export.xlsx`;

        }
    );

}

function registerProjectTenderExport(projectId) {
    const button = document.getElementById("export-project-tender");
    if (!button) return;

    button.addEventListener("click", async () => {
        clearTimeout(saveTimeout);
        await saveProject(projectId);
        const selection = await openTenderExportModal();
        if (!selection) return;

        const formats = selection.format === "both"
            ? ["word", "gaeb"]
            : [selection.format];
        for (const format of formats) {
            const downloaded = await downloadTenderFile(
                projectId,
                format,
                selection
            );
            if (!downloaded) break;
        }
    });
}

async function downloadTenderFile(
    projectId,
    format,
    selection
) {
    const response = await fetch(
        `/api/projects/${projectId}/tender?format=${format}&prices=${selection.prices}&gaebType=${selection.gaebType}`
    );
    const contentType = String(
        response.headers.get("content-type") ?? ""
    ).toLowerCase();
    const expectedType = format === "word"
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : "application/xml";

    if (!response.ok || !contentType.includes(expectedType)) {
        let detail = "";
        try {
            const payload = await response.json();
            detail = payload.error ?? "";
        } catch {
            detail = contentType.includes("text/html")
                ? "Der laufende Server hat statt der Exportdatei eine HTML-Seite geliefert."
                : `Unerwarteter Dateityp: ${contentType || "unbekannt"}`;
        }
        await showAlert(
            `${format === "word" ? "Word" : "GAEB"}-Export fehlgeschlagen. ${detail}`.trim(),
            { title: "Ausschreibungsexport" }
        );
        return false;
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const projectName = sanitizeDownloadFilename(
        currentProject?.name || "Projekt"
    );
    const extension = format === "word"
        ? "docx"
        : `x${selection.gaebType}`;
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `${projectName}-Ausschreibung.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return true;
}

function sanitizeDownloadFilename(value) {
    return String(value ?? "Projekt")
        .replace(/[\\/:*?"<>|]/g, "_")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 120)
        || "Projekt";
}

function openTenderExportModal() {
    return new Promise(resolve => {
        const modal = document.createElement("div");
        modal.className = "project-modal-backdrop";
        modal.innerHTML = `
            <form class="project-modal project-tender-modal">
                <h3>${i18n.t("project.tenderTitle")}</h3>
                <p>${i18n.t("project.tenderDescription")}</p>
                <fieldset>
                    <legend>${i18n.t("project.tenderFormat")}</legend>
                    <label><input type="radio" name="format" value="word" checked> Word (.docx)</label>
                    <label><input type="radio" name="format" value="gaeb"> GAEB XML</label>
                    <label><input type="radio" name="format" value="both"> ${i18n.t("project.tenderBoth")}</label>
                </fieldset>
                <p class="project-tender-gaeb-warning" hidden>
                    ${i18n.t("project.tenderGaebWarning")}
                </p>
                <fieldset class="project-tender-gaeb-types">
                    <legend>${i18n.t("project.tenderGaebType")}</legend>
                    <label><input type="radio" name="gaebType" value="81"> X81 – ${i18n.t("project.tenderX81")}</label>
                    <label><input type="radio" name="gaebType" value="82" checked> X82 – ${i18n.t("project.tenderX82")}</label>
                    <label><input type="radio" name="gaebType" value="83"> X83 – ${i18n.t("project.tenderX83")}</label>
                    <label><input type="radio" name="gaebType" value="84"> X84 – ${i18n.t("project.tenderX84")}</label>
                </fieldset>
                <fieldset>
                    <legend>${i18n.t("project.tenderPrices")}</legend>
                    <label><input type="radio" name="prices" value="none"> ${i18n.t("project.tenderNoPrices")}</label>
                    <label><input type="radio" name="prices" value="list" checked> ${i18n.t("project.tenderListPrices")}</label>
                    <label><input type="radio" name="prices" value="discounted"> ${i18n.t("project.tenderDiscountedPrices")}</label>
                </fieldset>
                <p class="project-tender-hint">${i18n.t("project.tenderHint")}</p>
                <div class="project-modal-actions">
                    <button type="button" data-action="cancel">${i18n.t("project.cancel")}</button>
                    <button type="submit">${i18n.t("project.tenderCreate")}</button>
                </div>
            </form>`;
        const close = result => {
            modal.remove();
            resolve(result);
        };
        modal.addEventListener("mousedown", event => {
            if (event.target === modal) close(null);
        });
        modal.querySelector("[data-action=cancel]").addEventListener("click", () => close(null));
        const synchronizePrices = () => {
            const format = modal.querySelector("input[name=format]:checked").value;
            const usesGaeb = format !== "word";
            const gaebType = modal.querySelector("input[name=gaebType]:checked").value;
            const requiresPrices = gaebType === "82" || gaebType === "84";
            modal.querySelector(".project-tender-gaeb-warning").hidden = !usesGaeb;
            const noPrices = modal.querySelector("input[name=prices][value=none]");
            const listPrices = modal.querySelector("input[name=prices][value=list]");
            modal.querySelectorAll("input[name=gaebType]").forEach(input => {
                input.disabled = !usesGaeb;
            });
            noPrices.disabled = usesGaeb && requiresPrices;
            if (usesGaeb && requiresPrices && noPrices.checked) listPrices.checked = true;
            modal.querySelectorAll("input[name=prices]:not([value=none])").forEach(input => {
                input.disabled = usesGaeb && !requiresPrices;
            });
            if (usesGaeb && !requiresPrices) noPrices.checked = true;
        };
        modal.querySelectorAll("input[name=gaebType]").forEach(input => {
            input.addEventListener("change", synchronizePrices);
        });
        modal.querySelectorAll("input[name=format]").forEach(input => {
            input.addEventListener("change", synchronizePrices);
        });
        synchronizePrices();
        modal.querySelector("form").addEventListener("submit", event => {
            event.preventDefault();
            close({
                format: new FormData(event.currentTarget).get("format"),
                prices: new FormData(event.currentTarget).get("prices"),
                gaebType: new FormData(event.currentTarget).get("gaebType")
            });
        });
        document.body.appendChild(modal);
        modal.querySelector("input").focus();
    });
}

function updateProjectStructurePrices() {

    document
        .querySelectorAll(
            ".node-article"
        )
        .forEach(articleElement => {
            const article =
                getCurrentArticleByNumber(
                    articleElement.dataset.articleNumber
                );
            const quantity =
                Number(
                    articleElement
                        .querySelector(
                            ".node-article-quantity-input"
                        )
                        ?.value
                    ??
                    articleElement.dataset.quantity
                )
                ||
                1;
            const unitPrice =
                getStructureArticleUnitPrice(
                    article,
                    currentNodeArticles.find(item =>
                        String(item.id) === String(articleElement.dataset.id)
                    )
                );
            const priceElement =
                articleElement.querySelector(
                    ".node-article-price"
                );

            if (priceElement) {
                priceElement.textContent =
                    `${formatQuantity(quantity)} x ${formatCurrency(unitPrice)} = ${formatCurrency(unitPrice * quantity)}`;
            }
        });

    updateProjectNodeTotals();
}

function registerProjectOverview(
    projectId
) {
    const overviewButton =
        document.getElementById(
            "show-project-overview"
        );

    if (!overviewButton) {
        return;
    }

    overviewButton.addEventListener(
        "click",
        async () => {
            clearTimeout(
                saveTimeout
            );
            await saveProject(
                projectId
            );

            const currentName =
                document.getElementById(
                    "project-name"
                )?.value
                ??
                currentProject?.name
                ??
                "";

            openProjectOverview({
                project: {
                    ...(currentProject ?? {}),
                    name: currentName
                },
                customer:
                    currentProjectCustomer,
                nodes:
                    currentNodes,
                nodeArticles:
                    currentNodeArticles,
                articles:
                    currentArticles,
                getArticleIcon,
                getArticleDiscountPercent,
                nodeLabels: getEffectiveProjectNodeLabels(),
                nodeLabelSettings: currentProjectNodeLabelSettings,
                articleLabels: currentProjectArticleLabels,
                articleLabelSettings: currentProjectArticleLabelSettings,
                articleLabelHidden: currentProjectArticleLabelHidden,
                onSaveOverviewColors: async colors => {
                    const response = await fetch(`/api/projects/${projectId}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            ...getProjectFormData(),
                            overviewColors: colors
                        })
                    });
                    if (!response.ok) {
                        const result = await response.json().catch(() => ({}));
                        throw new Error(result.error || i18n.t("project.colorsSaveFailed"));
                    }
                    currentProject.overviewColors = JSON.stringify(colors);
                    updateProjectNodeIconColors();
                },
                labels: {
                    title:
                        i18n.t("project.overviewTitle"),
                    project:
                        i18n.t("project.overviewProject"),
                    empty:
                        i18n.t("project.overviewEmpty"),
                    noStructure:
                        i18n.t("project.overviewNoStructure"),
                    zoomIn:
                        i18n.t("project.overviewZoomIn"),
                    zoomOut:
                        i18n.t("project.overviewZoomOut"),
                    fit:
                        i18n.t("project.overviewFit"),
                    print:
                        i18n.t("project.overviewPrint"),
                    close:
                        i18n.t("project.overviewClose"),
                    hint:
                        i18n.t("project.overviewHint"),
                    overviewView:
                        i18n.t("project.overviewView"),
                    detailView:
                        i18n.t("project.overviewDetailView"),
                    page:
                        i18n.t("project.overviewPage"),
                    overviewPart:
                        i18n.t("project.overviewPart"),
                    customer:
                        i18n.t("project.customer"),
                    customerNumber:
                        i18n.t("customers.customerNumber"),
                    customerProcessNumber:
                        i18n.t("customers.customerProcessNumber"),
                    summaryFields:
                        i18n.t("project.overviewSummaryFields"),
                    summaryMeters:
                        i18n.t("project.overviewSummaryMeters"),
                    summaryPositions:
                        i18n.t("project.overviewSummaryPositions"),
                    directContent:
                        i18n.t("project.overviewDirectContent"),
                    buildingOverview:
                        i18n.t("project.overviewBuildingOverview"),
                    distributionOverview:
                        i18n.t("project.overviewDistributionOverview"),
                    prices:
                        i18n.t("project.overviewPrices"),
                    withoutPrices:
                        i18n.t("project.overviewWithoutPrices"),
                    withPrices:
                        i18n.t("project.overviewWithPrices"),
                    priceBasis:
                        i18n.t("project.overviewPriceBasis"),
                    price:
                        i18n.t("project.overviewPrice"),
                    listPrices:
                        i18n.t("project.structureListPrices"),
                    discountedPrices:
                        i18n.t("project.structureDiscountedPrices"),
                    levelColors:
                        i18n.t("project.levelColors"),
                    overviewTotal:
                        i18n.t("project.overviewTotal"),
                    overviewArticle:
                        i18n.t("project.overviewArticle"),
                    levelColorsHint:
                        i18n.t("project.levelColorsHint"),
                    colorHeader:
                        i18n.t("project.colorHeader"),
                    colorFill:
                        i18n.t("project.colorFill"),
                    hexColor:
                        i18n.t("project.overviewColorHex"),
                    saveColors:
                        i18n.t("project.saveColors"),
                    resetColors:
                        i18n.t("project.resetColors"),
                    nodeTypes: {
                        building:
                            i18n.t("project.overviewBuilding"),
                        generalPosition:
                            i18n.t("project.overviewGeneralPosition"),
                        panel:
                            i18n.t("project.overviewPanel"),
                        field:
                            i18n.t("project.overviewField"),
                        meter:
                            i18n.t("project.overviewMeter")
                    }
                }
            });
        }
    );
}

function registerProjectDelete(
    projectId,
    project
) {

    const deleteButton =
        document.getElementById(
            "delete-project"
        );

    if (!deleteButton) {

        return;

    }

    deleteButton.addEventListener(
        "click",
        async () => {

            const confirmed =
                await showConfirm(
                    i18n.t("project.deleteProjectConfirm").replace("{name}", project.name ?? ""),
                    {
                        title: i18n.t("project.deleteProject"),
                        confirmText: i18n.t("project.delete"),
                        danger: true
                    }
                );

            if (!confirmed) {

                return;

            }

            clearTimeout(
                saveTimeout
            );

            try {
                const response = await fetch(
                    `/api/projects/${projectId}`,
                    { method: "DELETE" }
                );
                const responseText = await response.text();
                let result = {};
                try {
                    result = responseText ? JSON.parse(responseText) : {};
                } catch {
                    result = {};
                }

                console.info("[ProjectBuilder] Project deletion response", {
                    projectId,
                    status: response.status,
                    success: result.success === true
                });

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.error
                        || `${i18n.t("project.deleteProjectError")} (HTTP ${response.status})`
                    );
                }

                router.navigate("/projects");
            } catch (error) {
                console.error("[ProjectBuilder] Project deletion failed", {
                    projectId,
                    message: error?.message ?? String(error)
                });
                await showAlert(
                    error?.message
                    || i18n.t("project.deleteProjectError")
                );
            }

        }
    );

}

async function saveProject(
    projectId,
    projectFormData = getProjectFormData()
) {

    await fetch(

        `/api/projects/${projectId}`,

        {

            method: "PUT",

            headers: {

                "Content-Type":
                    "application/json"

            },

            body: JSON.stringify(
                projectFormData
            )

        }

    );

}

function registerProjectFileExport(projectId) {
    const button = document.getElementById("export-project-file");
    if (!button) return;
    button.addEventListener("click", async () => {
        clearTimeout(saveTimeout);
        await saveProject(projectId);
        window.location.href = `/api/projects/${projectId}/export.projectbuilder.json`;
    });
}

async function loadSalesforceProjectLinks(projectId, hasSalesforceId) {
    if (!hasSalesforceId) return { opportunity: null, quote: null };
    try {
        return await withSalesforceConnectionRetry(async () => {
            const response = await fetch(`/api/salesforce/projects/${projectId}/links`);
            const links = await response.json();
            if (!response.ok) throw new Error(links.error);
            return links;
        });
    } catch {
        return { opportunity: null, quote: null };
    }
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
}

function formatSalesforceQuoteLabel(name, quoteNumber) {
    const label = String(name || quoteNumber || "");
    return quoteNumber && label !== String(quoteNumber)
        ? `${label} (${quoteNumber})`
        : label;
}

function getProjectFormData() {

    return {

        name:
            document.getElementById(
                "project-name"
            ).value,

        customerId:
            document.getElementById(
                "project-customer"
            ).value || null,

        customerProcessNumber:
            document.getElementById(
                "project-customer-process-number"
            ).value,

        salesforceCaseId:
            currentProject?.salesforceCaseId ?? null,

        projectDiscount:
            document.getElementById(
                "project-discount"
            ).value || 0,

        searchAllArticleData:
            document.getElementById(
                "project-article-search-all"
            )?.checked !== false,

        description:
            document.getElementById(
                "project-description"
            ).value

    };

}

function getProjectNodeOverviewIconColor(
    node
) {

    const customColor =
        String(node.overviewColor ?? "").toLowerCase();

    if (isValidProjectOverviewColor(customColor)) {
        return customColor;
    }

    let projectColors =
        currentProject?.overviewColors;

    if (typeof projectColors === "string") {
        try {
            projectColors = JSON.parse(projectColors);
        } catch {
            projectColors = {};
        }
    }

    const configuredColor =
        projectColors?.[node.type]?.header;

    if (isValidProjectOverviewColor(configuredColor)) {
        return String(configuredColor).toLowerCase();
    }

    return {
        building: "#4f7191",
        generalPosition: "#687f9d",
        panel: "#578986",
        field: "#819b77",
        meter: "#b18a55"
    }[node.type]
        ??
        "#526173";

}

function updateProjectNodeIconColor(
    node
) {

    document
        .querySelectorAll(
            ".project-node"
        )
        .forEach(nodeElement => {
            if (
                String(nodeElement.dataset.id)
                !==
                String(node.id)
            ) {
                return;
            }

            const icon =
                nodeElement.querySelector(
                    ".project-node-icon"
                );

            if (icon) {
                icon.style.color =
                    getProjectNodeOverviewIconColor(node);
            }
        });

}

function updateProjectNodeIconColors() {

    currentNodes.forEach(
        updateProjectNodeIconColor
    );

}

function getNodeIcon(
    type
) {

    switch(type) {

        case "building":
            return utils.icons.building;

        case "generalPosition":
            return utils.icons.generalPosition;

        case "panel":
            return utils.icons.panel;

        case "field":
            return utils.icons.field;

        case "meter":
            return utils.icons.meter;

        default:
            return "📄";

    }

}

function getNextNodeType(
    type
) {

    switch(type) {

        case "building":

            return {

                type: "panel",

                name: i18n.t("project.newPanel")

            };

        case "panel":

            return {

                type: "field",

                name: i18n.t("project.newField")

            };

        case "field":

            return {

                type: "meter",

                name: i18n.t("project.newMeter")

            };

        default:

            return null;

    }

}

function getAdditionalNodeTypes(
    type
) {

    const options = [];

    if (
        type === "building"
        ||
        type === "panel"
        ||
        type === "field"
    ) {

        options.push({
            type: "generalPosition",
            label: i18n.t("project.addGeneralPosition")
        });

    }

    if (
        type === "building"
        ||
        type === "panel"
        ||
        type === "generalPosition"
    ) {

        options.push({
            type: "meter",
            label: i18n.t("project.addNode.meter")
        });

    }

    return options;

}

function getNodeCreationDefaults(
    type
) {

    switch (type) {

        case "generalPosition":
            return {
                label: i18n.t("project.addGeneralPosition"),
                name: i18n.t("project.newGeneralPosition")
            };

        case "meter":
            return {
                label: i18n.t("project.addNode.meter"),
                name: i18n.t("project.newMeter")
            };

        default:
            return {
                label: getAddNodeLabel(type),
                name: ""
            };

    }

}


function registerArticleDragSources() {

    document
        .querySelectorAll(
            ".project-article"
        )
        .forEach(articleElement => {

            if (
                articleElement.dataset.articleDragRegistered
                ===
                "true"
            ) {

                return;

            }

            articleElement.dataset.articleDragRegistered =
                "true";

            articleElement.addEventListener(
                "dragstart",
                event => {

                    if (
                        event.target.closest(
                            ".article-favorite-toggle"
                        )
                    ) {

                        event.preventDefault();
                        return;

                    }

                    articleElement.classList.add(
                        "dragging"
                    );

                    draggedArticleNumber =
                        articleElement.dataset.articleNumber;

                    event.dataTransfer.effectAllowed =
                        "copy";

                    event.dataTransfer.setData(
                        "application/x-project-article-number",
                        articleElement.dataset.articleNumber
                    );

                    event.dataTransfer.setData(
                        "text/plain",
                        articleElement.dataset.articleNumber
                    );

                }
            );

            articleElement.addEventListener(
                "dragend",
                () => {

                    articleElement.classList.remove(
                        "dragging"
                    );

                    clearArticleDropIndicators();

                    draggedArticleNumber =
                        null;

                }

            );

        });

}

function registerArticleDropTargets(
    projectId
) {

    document
        .querySelectorAll(
            ".project-node"
        )
        .forEach(node => {

            const dropTarget =
                node.closest(
                    ".project-node-wrapper"
                );

            if (!dropTarget) {

                return;

            }

            if (
                dropTarget.dataset.articleDropRegistered
                ===
                "true"
            ) {

                return;

            }

            dropTarget.dataset.articleDropRegistered =
                "true";

            const handleArticleDragOver =
                event => {

                    const eventNode =
                        getProjectNodeFromDropEvent(
                            event
                        );

                    if (
                        eventNode
                        &&
                        eventNode !== node
                    ) {

                        return;

                    }

                    const articleNumber =
                        getDraggedArticleNumber(
                            event
                        );

                    if (!articleNumber) {

                        return;

                    }

                    if (
                        event.target.closest(
                            ".node-article"
                        )
                        ||
                        articleSwapMode
                    ) {

                        return;

                    }

                    const articleChildren =
                        getDirectNodeArticleChildren(
                            dropTarget
                        );

                    if (
                        isDirectNodeArticleChildrenTarget(
                            event,
                            articleChildren
                        )
                    ) {

                        const placement =
                            getNodeArticleDropPlacement(
                                articleChildren,
                                event
                            );

                        event.preventDefault();
                        event.stopPropagation();
                        event.dataTransfer.dropEffect =
                            "copy";
                        clearArticleDropIndicators();

                        if (placement.targetArticle) {

                            markNodeArticleDropPosition(
                                placement.targetArticle,
                                placement.insertAfter
                            );

                        } else {

                            markNodeArticleDropTarget(
                                node
                            );

                        }

                        return;

                    }

                    event.preventDefault();
                    event.stopPropagation();

                    event.dataTransfer.dropEffect =
                        "copy";

                    markNodeArticleDropTarget(
                        node
                    );

                };

            dropTarget.addEventListener(
                "dragleave",
                event => {

                    if (
                        dropTarget.contains(
                            event.relatedTarget
                        )
                    ) {

                        return;

                    }

                    node.classList.remove(
                        "article-drop-over"
                    );

                }
            );

            const handleArticleDrop =
                async event => {

                    const eventNode =
                        getProjectNodeFromDropEvent(
                            event
                        );

                    if (
                        eventNode
                        &&
                        eventNode !== node
                    ) {

                        return;

                    }

                    const articleNumber =
                        getDraggedArticleNumber(
                            event
                        );

                    if (!articleNumber) {

                        return;

                    }

                    if (
                        event.target.closest(
                            ".node-article"
                        )
                        ||
                        articleSwapMode
                    ) {

                        return;

                    }

                    const articleChildren =
                        getDirectNodeArticleChildren(
                            dropTarget
                        );

                    if (
                        isDirectNodeArticleChildrenTarget(
                            event,
                            articleChildren
                        )
                    ) {

                        event.preventDefault();
                        event.stopPropagation();

                        const placement =
                            getNodeArticleDropPlacement(
                                articleChildren,
                                event
                            );
                        const fullArticle =
                            getCurrentArticleByNumber(
                                articleNumber
                            );

                        clearArticleDropIndicators();

                        if (!fullArticle) {

                            return;

                        }

                        await addArticleToNode(
                            node.dataset.id,
                            articleNumber,
                            fullArticle,
                            projectId,
                            placement.sortOrder
                        );

                        draggedArticleNumber =
                            null;

                        return;

                    }

                    event.preventDefault();
                    event.stopPropagation();

                    node.classList.remove(
                        "article-drop-over"
                    );

                    const fullArticle =
                        getCurrentArticleByNumber(
                            articleNumber
                        );

                    await addArticleToNode(
                        node.dataset.id,
                        articleNumber,
                        fullArticle,
                        projectId
                    );

                    draggedArticleNumber =
                        null;

                };

            dropTarget.addEventListener(
                "dragover",
                handleArticleDragOver,
                true
            );

            dropTarget.addEventListener(
                "drop",
                handleArticleDrop,
                true
            );

        });

}

function getDraggedArticleNumber(
    event
) {

    return draggedArticleNumber
    ||
    event.dataTransfer.getData(
        "application/x-project-article-number"
    );

}

function getDirectNodeArticleChildren(
    dropTarget
) {
    return dropTarget?.querySelector(
        ":scope > .project-node-children"
    ) || null;
}

function getProjectNodeFromDropEvent(
    event
) {

    const target =
        event.target;
    const directNode =
        target?.closest?.(
            ".project-node"
        );

    if (directNode) {

        return directNode;

    }

    const wrapper =
        target?.closest?.(
            ".project-node-wrapper"
        );

    return wrapper?.querySelector(
        ":scope > .project-node"
    )
        ??
        null;

}

function isDirectNodeArticleChildrenTarget(
    event,
    children
) {
    return Boolean(
        children
        &&
        event.target.closest(
            ".project-node-children"
        ) === children
    );
}

function getNodeArticleDropPlacement(
    children,
    event,
    draggedArticle = null
) {
    const articles =
        Array.from(
            children?.querySelectorAll(
                ":scope > .node-article"
            ) || []
        ).filter(article =>
            article !== draggedArticle
        );

    const targetArticle =
        articles.find(article => {
            const rect =
                article.getBoundingClientRect();

            return event.clientY <
                rect.top + rect.height / 2;
        }) || null;

    if (targetArticle) {
        return {
            targetArticle,
            insertAfter: false,
            sortOrder: articles.indexOf(
                targetArticle
            ),
            referenceElement: targetArticle
        };
    }

    const lastArticle =
        articles[articles.length - 1] || null;

    return {
        targetArticle: lastArticle,
        insertAfter: Boolean(lastArticle),
        sortOrder: articles.length,
        referenceElement: lastArticle
            ? lastArticle.nextSibling
            : children?.querySelector(
                ":scope > .project-node-wrapper"
            ) || null
    };
}

function placeNodeArticleAtDropPlacement(
    article,
    nodeId,
    children,
    placement
) {
    article.dataset.nodeId =
        nodeId;

    insertElementBeforeIfChanged(
        children,
        article,
        placement.referenceElement
    );
}

function mergeArticleRecords(...collections) {

    const recordsByNumber = new Map();

    collections
        .flatMap(collection => Array.isArray(collection) ? collection : [])
        .forEach(article => {
            const key = String(article?.articleNumber ?? "");
            if (key) recordsByNumber.set(key, article);
        });

    return Array.from(recordsByNumber.values());

}

function registerArticleSearch(
    projectId
) {

    const search =
        document.getElementById(
            "project-article-search"
        );

    if (!search) {

        return;

    }

    const searchAll = document.getElementById("project-article-search-all");
    let searchTimeout = null;
    const loadCatalogForCurrentSearch = () => {
        clearTimeout(searchTimeout);
        searchTimeout = null;
        return loadProjectArticleCatalogPage(projectId, {
            search: search.value,
            offset: 0,
            allFields: searchAll?.checked !== false
        });
    };
    const loadSearchResults = () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            searchTimeout = null;
            loadCatalogForCurrentSearch();
        }, 180);
    };

    search.addEventListener("input", loadSearchResults);
    searchAll?.addEventListener("change", event => {
        event.stopPropagation();
        loadCatalogForCurrentSearch();
    });

}

async function loadProjectArticleCatalogPage(
    projectId,
    { search = currentArticleCatalogSearch, offset = 0, allFields = true } = {}
) {

    const requestId = ++articleCatalogRequestId;
    const params = new URLSearchParams({
        limit: String(projectArticlePageSize),
        offset: String(Math.max(Number(offset) || 0, 0)),
        search: String(search ?? ""),
        allFields: allFields ? "1" : "0"
    });
    const response = await fetch(`/api/articles?${params.toString()}`);

    if (!response.ok || requestId !== articleCatalogRequestId) return;

    const articles = await response.json();
    if (requestId !== articleCatalogRequestId) return;

    currentArticleCatalog = Array.isArray(articles) ? articles : [];
    currentArticleCatalogTotal = Number(
        response.headers.get("X-Total-Count")
    ) || currentArticleCatalog.length;
    currentArticleCatalogOffset = Math.max(Number(offset) || 0, 0);
    currentArticleCatalogSearch = String(search ?? "");
    currentArticles = mergeArticleRecords(currentArticles, currentArticleCatalog);

    const list = document.getElementById("project-article-list");
    if (list) list.innerHTML = renderArticleList(currentArticleCatalog);

    registerArticleDragSources();
    registerArticleFavoriteButtons(currentArticleCatalog, projectId);
    renderArticleCatalogPagination(projectId);

}

function renderArticleCatalogPagination(projectId) {

    const container = document.getElementById("project-article-pagination");
    if (!container) return;

    const pageCount = Math.max(
        Math.ceil(currentArticleCatalogTotal / projectArticlePageSize),
        1
    );
    const currentPage = Math.floor(
        currentArticleCatalogOffset / projectArticlePageSize
    ) + 1;

    if (currentArticleCatalogTotal <= projectArticlePageSize) {
        container.hidden = true;
        container.innerHTML = "";
        return;
    }

    container.hidden = false;
    container.innerHTML = `
        <button id="project-article-page-previous" type="button" ${currentPage <= 1 ? "disabled" : ""}>
            ${i18n.t("articles.pagePrevious")}
        </button>
        <span>${i18n.t("articles.pageInfo")
            .replace("{page}", currentPage)
            .replace("{pages}", pageCount)
            .replace("{count}", currentArticleCatalogTotal)}</span>
        <button id="project-article-page-next" type="button" ${currentPage >= pageCount ? "disabled" : ""}>
            ${i18n.t("articles.pageNext")}
        </button>
    `;

    document.getElementById("project-article-page-previous")?.addEventListener(
        "click",
        () => loadProjectArticleCatalogPage(projectId, {
            search: currentArticleCatalogSearch,
            offset: currentArticleCatalogOffset - projectArticlePageSize,
            allFields: document.getElementById("project-article-search-all")?.checked !== false
        })
    );
    document.getElementById("project-article-page-next")?.addEventListener(
        "click",
        () => loadProjectArticleCatalogPage(projectId, {
            search: currentArticleCatalogSearch,
            offset: currentArticleCatalogOffset + projectArticlePageSize,
            allFields: document.getElementById("project-article-search-all")?.checked !== false
        })
    );

}

function getArticleSearchText(article = {}, includeAllData = false) {
    const searchableArticle = includeAllData ? article : {
        articleNumber: article.articleNumber,
        manufacturerType: article.manufacturerType
    };
    return normalizeSearchText(
        Object.values(searchableArticle)
            .filter(value => value !== null && value !== undefined)
            .join(" ")
    );
}

function normalizeSearchText(
    value
) {

    return String(value ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .trim();

}

function registerArticleFavorites(
    articles,
    projectId
) {

    registerArticleFavoriteButtons(
        articles,
        projectId
    );

    registerArticleFavoritesToggle(
        articles,
        projectId
    );

    registerFavoriteArticleRemoveButtons(
        articles,
        projectId
    );

    registerFavoriteArticleDragAndDrop();

    syncArticleListHeight();

}

function registerArticleFavoriteButtons(
    articles,
    projectId
) {

    document
        .querySelectorAll(
            ".article-favorite-toggle"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                event => {

                    event.stopPropagation();

                    const articleNumber =
                        String(
                            button.dataset.articleNumber
                        );

                    const favoriteArticleNumbers =
                        getFavoriteArticleNumbers();

                    if (
                        favoriteArticleNumbers.has(
                            articleNumber
                        )
                    ) {

                        favoriteArticleNumbers.delete(
                            articleNumber
                        );

                    } else {

                        favoriteArticleNumbers.add(
                            articleNumber
                        );

                    }

                    saveFavoriteArticleNumbers(
                        favoriteArticleNumbers
                    );

                    syncArticleFavoriteButtons(
                        articleNumber,
                        favoriteArticleNumbers.has(
                            articleNumber
                        )
                    );

                    renderArticleFavoritesPanel(
                        currentArticles,
                        projectId
                    );

                }
            );

        });

}

function syncArticleFavoriteButtons(
    articleNumber,
    isFavorite
) {

    document
        .querySelectorAll(
            `.article-favorite-toggle[data-article-number="${articleNumber}"]`
        )
        .forEach(button => {

            button.classList.toggle(
                "active",
                isFavorite
            );

            button.setAttribute(
                "aria-pressed",
                isFavorite
                    ? "true"
                    : "false"
            );

            button.textContent =
                isFavorite
                    ? "★"
                    : "☆";

        });

}

function renderArticleFavoritesPanel(
    articles,
    projectId
) {

    const favorites =
        document.getElementById(
            "project-article-favorites"
        );

    if (!favorites) {

        return;

    }

    favorites.innerHTML =
        renderFavoriteArticles(
            currentArticles
        );

    registerArticleFavoritesToggle(
        currentArticles,
        projectId
    );

    registerFavoriteArticleRemoveButtons(
        currentArticles,
        projectId
    );

    registerFavoriteArticleDragAndDrop();

    syncArticleListHeight();

}

function registerArticleFavoritesToggle(
    articles,
    projectId
) {

    const toggle =
        document.getElementById(
            "project-article-favorites-toggle"
        );

    if (!toggle) {

        return;

    }

    toggle.addEventListener(
        "click",
        () => {

            saveArticleFavoritesCollapsed(
                !areArticleFavoritesCollapsed()
            );

            renderArticleFavoritesPanel(
                currentArticles,
                projectId
            );

            syncArticleListHeight();

        }
    );

}

function registerFavoriteArticleRemoveButtons(
    articles,
    projectId
) {

    document
        .querySelectorAll(
            ".project-article-favorite-remove"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                event => {

                    event.stopPropagation();

                    const articleNumber =
                        String(button.dataset.articleNumber);

                    const favoriteArticleNumbers =
                        getFavoriteArticleNumbers();

                    favoriteArticleNumbers.delete(articleNumber);
                    saveFavoriteArticleNumbers(favoriteArticleNumbers);
                    syncArticleFavoriteButtons(articleNumber, false);
                    renderArticleFavoritesPanel(currentArticles, projectId);

                }
            );

        });

}

function registerFavoriteArticleDragAndDrop() {

    const favoriteList =
        document.querySelector(
            ".project-article-favorites-list"
        );

    if (
        favoriteList
        &&
        favoriteList.dataset.favoriteListDragRegistered
        !==
        "true"
    ) {

        favoriteList.dataset.favoriteListDragRegistered =
            "true";

        favoriteList.addEventListener(
            "dragover",
            event => {

                const draggedFavorite =
                    document.querySelector(
                        ".project-article-favorite.dragging"
                    );

                if (!draggedFavorite) {

                    return;

                }

                event.preventDefault();
                event.stopPropagation();
                event.dataTransfer.dropEffect =
                    "move";

                if (
                    event.target.closest?.(
                        ".project-article-favorite"
                    )
                    ===
                    draggedFavorite
                ) {

                    return;

                }

                const referenceElement =
                    getFavoriteDropReference(
                        favoriteList,
                        event,
                        draggedFavorite
                    );

                insertElementBeforeIfChanged(
                    favoriteList,
                    draggedFavorite,
                    referenceElement
                );

            },
            true
        );

        favoriteList.addEventListener(
            "drop",
            event => {

                const draggedFavorite =
                    document.querySelector(
                        ".project-article-favorite.dragging"
                    );

                if (!draggedFavorite) {

                    return;

                }

                event.preventDefault();
                event.stopPropagation();
                draggedFavorite.dataset.favoriteListDrop =
                    "true";
                saveFavoriteOrderFromDom();

            },
            true
        );

    }

    document
        .querySelectorAll(
            ".project-article-favorite"
        )
        .forEach(favorite => {

            if (
                favorite.dataset.favoriteDragRegistered
                ===
                "true"
            ) {

                return;

            }

            favorite.dataset.favoriteDragRegistered =
                "true";

            favorite.addEventListener(
                "dragstart",
                event => {

                    event.stopPropagation();

                    favorite.dataset.favoriteOriginalOrder =
                        JSON.stringify(
                            getFavoriteOrderFromDom()
                        );

                    favorite.dataset.favoriteListDrop =
                        "false";

                    favorite.classList.add(
                        "dragging"
                    );

                    draggedArticleNumber =
                        favorite.dataset.articleNumber;

                    event.dataTransfer.effectAllowed =
                        "copyMove";

                    event.dataTransfer.setData(
                        "application/x-project-article-number",
                        favorite.dataset.articleNumber
                    );

                    event.dataTransfer.setData(
                        "text/plain",
                        favorite.dataset.articleNumber
                    );

                }
            );

            favorite.addEventListener(
                "dragend",
                () => {

                    const wasDroppedInFavoriteList =
                        favorite.dataset.favoriteListDrop
                        ===
                        "true";
                    let originalOrder = [];

                    try {

                        originalOrder = JSON.parse(
                            favorite.dataset.favoriteOriginalOrder
                            ||
                            "[]"
                        );

                    } catch {

                        originalOrder = [];

                    }

                    favorite.classList.remove(
                        "dragging"
                    );

                    clearArticleDropIndicators();

                    draggedArticleNumber =
                        null;

                    favorite.dataset.wasDragged =
                        "true";

                    if (wasDroppedInFavoriteList) {

                        saveFavoriteOrderFromDom();

                    } else {

                        restoreFavoriteOrderInDom(
                            originalOrder
                        );

                    }

                    delete favorite.dataset.favoriteOriginalOrder;
                    delete favorite.dataset.favoriteListDrop;

                    window.setTimeout(
                        () => {

                            favorite.dataset.wasDragged =
                                "false";

                        },
                        150
                    );

                }
            );

            favorite.addEventListener(
                "dragover",
                event => {

                    const draggedFavorite =
                        document.querySelector(
                            ".project-article-favorite.dragging"
                        );

                    if (
                        !draggedFavorite
                        ||
                        draggedFavorite === favorite
                    ) {

                        return;

                    }

                    event.preventDefault();

                    const insertAfter =
                        shouldInsertFavoriteAfter(
                            draggedFavorite,
                            favorite,
                            event
                        );

                    insertElementBeforeIfChanged(
                        favorite.parentElement,
                        draggedFavorite,
                        insertAfter
                            ? favorite.nextSibling
                            : favorite
                    );

                }
            );

            favorite.addEventListener(
                "drop",
                event => {

                    const draggedFavorite =
                        document.querySelector(
                            ".project-article-favorite.dragging"
                        );

                    if (
                        !draggedFavorite
                        ||
                        draggedFavorite === favorite
                    ) {

                        return;

                    }

                    event.preventDefault();
                    event.stopPropagation();

                    draggedFavorite.dataset.favoriteListDrop =
                        "true";

                    saveFavoriteOrderFromDom();

                }
            );

        });

}

function registerNodeArticleCatalogDropTarget(
    projectId
) {
    const card = document.getElementById(
        "project-articles-card"
    );

    if (
        !card
        ||
        card.dataset.nodeArticleDropRegistered === "true"
    ) {
        return;
    }

    card.dataset.nodeArticleDropRegistered =
        "true";

    card.addEventListener(
        "dragover",
        event => {
            const draggedArticle =
                document.querySelector(
                    ".node-article.dragging"
                );

            if (!draggedArticle) {
                return;
            }

            const target =
                event.target.closest(
                    ".project-article, .project-article-favorite"
                );

            if (articleSwapMode && !target) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
            event.dataTransfer.dropEffect =
                "move";
            clearArticleDropIndicators();

            if (articleSwapMode) {
                target.classList.add(
                    "project-article-swap-target"
                );
            } else {
                card.classList.add(
                    "project-articles-drop-over"
                );
            }
        },
        true
    );

    card.addEventListener(
        "dragleave",
        event => {
            if (
                card.contains(
                    event.relatedTarget
                )
            ) {
                return;
            }

            clearArticleDropIndicators();
        },
        true
    );

    card.addEventListener(
        "drop",
        async event => {
            const draggedArticle =
                document.querySelector(
                    ".node-article.dragging"
                );

            if (!draggedArticle) {
                return;
            }

            const target =
                event.target.closest(
                    ".project-article, .project-article-favorite"
                );

            if (articleSwapMode && !target) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
            clearArticleDropIndicators();
            draggedArticle.dataset.dropHandled =
                "true";

            if (articleSwapMode) {
                await replaceDraggedNodeArticleWithCatalogArticle(
                    draggedArticle,
                    target.dataset.articleNumber,
                    projectId
                );
                return;
            }

            await removeNodeArticleFromProject(
                draggedArticle,
                projectId
            );
        },
        true
    );
}

function registerProjectArticleSwapDropTargets(
    projectId
) {

    const root = document.documentElement;

    if (
        root.dataset.projectArticleSwapDropRegistered
        ===
        "true"
    ) {

        return;

    }

    root.dataset.projectArticleSwapDropRegistered =
        "true";

    const getDropContext = event => {

        if (!articleSwapMode) {

            return null;

        }

        const draggedNodeArticle =
            document.querySelector(
                ".node-article.dragging"
            );
        const target =
            event.target?.closest?.(
                ".node-article, .project-article, .project-article-favorite"
            );

        if (!target) {

            return null;

        }

        if (draggedNodeArticle) {

            if (
                !target.matches(
                    ".project-article, .project-article-favorite"
                )
            ) {

                return null;

            }

            return {
                direction: "node-to-catalog",
                draggedNodeArticle,
                target,
                replacementArticleNumber:
                    target.dataset.articleNumber
            };

        }

        const draggedArticleNumber =
            getDraggedArticleNumber(event);

        if (
            !draggedArticleNumber
            ||
            !target.matches(
                ".node-article"
            )
        ) {

            return null;

        }

        return {
            direction: "catalog-to-node",
            target,
            replacementArticleNumber:
                draggedArticleNumber
        };

    };

    document.addEventListener(
        "dragover",
        event => {

            const context =
                getDropContext(event);

            if (!context) {

                return;

            }

            event.preventDefault();
            event.stopPropagation();
            event.dataTransfer.dropEffect =
                context.direction
                ===
                "node-to-catalog"
                    ? "move"
                    : "copy";
            clearArticleDropIndicators();

            if (
                context.direction
                ===
                "catalog-to-node"
            ) {

                markNodeArticleSwapTarget(
                    context.target
                );

            } else {

                context.target.classList.add(
                    "project-article-swap-target"
                );

            }

        },
        true
    );

    document.addEventListener(
        "drop",
        async event => {

            const context =
                getDropContext(event);

            if (!context) {

                return;

            }

            event.preventDefault();
            event.stopPropagation();
            clearArticleDropIndicators();

            const activeProjectId =
                currentProject?.id
                ??
                projectId;

            if (
                context.direction
                ===
                "catalog-to-node"
            ) {

                await replaceNodeArticleWithArticleNumber(
                    context.target,
                    context.replacementArticleNumber,
                    activeProjectId
                );

                return;

            }

            context.draggedNodeArticle.dataset.dropHandled =
                "true";

            await replaceDraggedNodeArticleWithCatalogArticle(
                context.draggedNodeArticle,
                context.replacementArticleNumber,
                activeProjectId
            );

        },
        true
    );

}

function saveFavoriteOrderFromDom() {

    saveFavoriteArticleNumberList(
        getFavoriteOrderFromDom()
    );

}

function getFavoriteOrderFromDom() {

    return Array.from(
        document.querySelectorAll(
            ".project-article-favorite"
        )
    ).map(favorite =>
        favorite.dataset.articleNumber
    );

}

function shouldInsertFavoriteAfter(
    draggedFavorite,
    favorite,
    event
) {

    const favoriteRect =
        favorite.getBoundingClientRect();
    const favoriteCenterX =
        favoriteRect.left
        +
        favoriteRect.width / 2;
    const favoriteCenterY =
        favoriteRect.top
        +
        favoriteRect.height / 2;
    const list = favorite.parentElement;
    const listStyles = list
        ? window.getComputedStyle(list)
        : null;
    const gridColumns = listStyles?.gridTemplateColumns
        ? listStyles.gridTemplateColumns
            .trim()
            .split(/\s+/)
            .filter(Boolean)
        : [];
    const isSingleColumn =
        listStyles?.flexDirection === "column"
        ||
        (
            listStyles?.display === "grid"
            &&
            gridColumns.length <= 1
        );

    if (isSingleColumn) {

        return event.clientY > favoriteCenterY;

    }

    const distanceFromCenterX =
        Math.abs(event.clientX - favoriteCenterX)
        /
        Math.max(favoriteRect.width, 1);
    const distanceFromCenterY =
        Math.abs(event.clientY - favoriteCenterY)
        /
        Math.max(favoriteRect.height, 1);

    if (
        distanceFromCenterY
        >
        distanceFromCenterX
    ) {

        return event.clientY > favoriteCenterY;

    }

    if (
        distanceFromCenterX
        >
        distanceFromCenterY
    ) {

        return event.clientX > favoriteCenterX;

    }

    const favoriteItems =
        list
            ? Array.from(
                list.querySelectorAll(
                    ".project-article-favorite"
                )
            )
            : [];
    const draggedIndex =
        favoriteItems.indexOf(draggedFavorite);
    const favoriteIndex =
        favoriteItems.indexOf(favorite);

    return draggedIndex > favoriteIndex;

}

function getFavoriteDropReference(
    favoriteList,
    event,
    draggedFavorite
) {

    const items = Array.from(
        favoriteList.querySelectorAll(
            ".project-article-favorite"
        )
    )
        .filter(item => item !== draggedFavorite)
        .map(item => ({
            item,
            rect: item.getBoundingClientRect()
        }))
        .sort((left, right) => {

            const topDifference =
                left.rect.top
                -
                right.rect.top;

            if (Math.abs(topDifference) > 4) {

                return topDifference;

            }

            return left.rect.left - right.rect.left;

        });

    if (items.length === 0) {

        return null;

    }

    const rows = [];

    items.forEach(entry => {

        const currentRow =
            rows[rows.length - 1];

        if (
            !currentRow
            ||
            Math.abs(entry.rect.top - currentRow.top) > 4
        ) {

            rows.push({
                top: entry.rect.top,
                bottom: entry.rect.bottom,
                items: [entry]
            });

            return;

        }

        currentRow.bottom = Math.max(
            currentRow.bottom,
            entry.rect.bottom
        );
        currentRow.items.push(entry);

    });

    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {

        const row = rows[rowIndex];

        if (event.clientY < row.top) {

            return row.items[0].item;

        }

        if (event.clientY <= row.bottom) {

            const itemBeforePointer =
                row.items.find(entry =>
                    event.clientX
                    <
                    entry.rect.left
                    +
                    entry.rect.width / 2
                );

            if (itemBeforePointer) {

                return itemBeforePointer.item;

            }

        }

    }

    return null;

}

function restoreFavoriteOrderInDom(
    favoriteOrder
) {

    const favoriteList =
        document.querySelector(
            ".project-article-favorites-list"
        );

    if (!favoriteList || !Array.isArray(favoriteOrder)) {

        return;

    }

    const favoritesByArticleNumber =
        new Map(
            Array.from(
                favoriteList.querySelectorAll(
                    ".project-article-favorite"
                )
            ).map(favorite => [
                String(favorite.dataset.articleNumber),
                favorite
            ])
        );

    favoriteOrder.forEach(articleNumber => {

        const favorite =
            favoritesByArticleNumber.get(
                String(articleNumber)
            );

        if (favorite) {

            favoriteList.append(favorite);

        }

    });

}

function insertElementBeforeIfChanged(
    parentElement,
    element,
    referenceElement
) {

    if (
        !parentElement
        ||
        element === referenceElement
        ||
        element.nextSibling === referenceElement
    ) {

        return;

    }

    parentElement.insertBefore(
        element,
        referenceElement
    );

}

function clearArticleDropIndicators() {

    document
        .querySelectorAll(
            ".project-node.article-drop-over, .project-node.article-mixed-drop-target"
        )
        .forEach(node => {

            node.classList.remove(
                "article-drop-over",
                "article-mixed-drop-target"
            );

        });

    document
        .querySelectorAll(
            ".project-articles-card.project-articles-drop-over, .project-article-swap-target"
        )
        .forEach(target => {

            target.classList.remove(
                "project-articles-drop-over",
                "project-article-swap-target"
            );

        });

    clearNodeArticleDropIndicators();

}

function clearNodeArticleDropIndicators() {

    document
        .querySelectorAll(
            ".node-article.drag-over, .node-article.article-drop-before, .node-article.article-drop-after, .node-article.article-swap-over"
        )
        .forEach(article => {

            article.classList.remove(
                "drag-over",
                "article-drop-before",
                "article-drop-after",
                "article-swap-over"
            );

        });

}

function markNodeArticleDropPosition(
    article,
    insertAfter
) {

    clearNodeArticleDropIndicators();

    article.classList.add(
        "drag-over",
        insertAfter
            ? "article-drop-after"
            : "article-drop-before"
    );

}

function markNodeArticleSwapTarget(
    article
) {

    clearArticleDropIndicators();

    article.classList.add(
        "article-swap-over"
    );

}

function markNodeArticleDropTarget(
    node
) {

    clearArticleDropIndicators();

    node.classList.add(
        "article-drop-over"
    );

}

async function addArticleToNode(
    nodeId,
    articleNumber,
    fullArticle,
    projectId,
    sortOrder = null
) {

    const response =
        await fetch(

            "/api/projectNodeArticles",

            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    projectNodeId:
                        nodeId,

                    articleNumber,

                    ...(Number.isFinite(sortOrder)
                        ? { sortOrder }
                        : {})

                })

            }

        );

    const nodeArticle =
        await response.json();

    upsertCurrentNodeArticle(
        nodeArticle
    );

    console.log(

        "Artikel hinzugefügt",

        articleNumber,

        "zu Node",

        nodeId

    );

    const targetNode =
        document.querySelector(
            `.project-node[data-id="${nodeId}"]`
        );

    if (!targetNode) {

        return;

    }

    const children =
        targetNode.parentElement.querySelector(
            ".project-node-children"
        );

    if (!children) {

        return;

    }

    collapsedNodes.delete(
        String(nodeId)
    );

    children.style.display =
        "block";

    const toggle =
        targetNode.querySelector(
            ".node-toggle"
        );

    if (toggle) {

        toggle.textContent =
            "▼";

    }

    const childNodeWrapper =
        children.querySelector(
            ":scope > .project-node-wrapper"
        );

    if (Number.isFinite(sortOrder)) {

        children.insertAdjacentHTML(
            "beforeend",
            renderNodeArticle(
                nodeId,
                articleNumber,
                fullArticle,
                nodeArticle,
                getProjectArticleLabels(nodeArticle.id)
            )
        );

        const insertedArticle =
            children.querySelector(
                `.node-article[data-id="${nodeArticle.id}"]`
            );
        const articleElements =
            Array.from(
                children.querySelectorAll(
                    ":scope > .node-article"
                )
            ).filter(articleElement =>
                articleElement !== insertedArticle
            );
        const referenceArticle =
            articleElements[sortOrder]
            ||
            childNodeWrapper;

        insertElementBeforeIfChanged(
            children,
            insertedArticle,
            referenceArticle
        );

    } else if (childNodeWrapper) {

        childNodeWrapper.insertAdjacentHTML(

                "beforebegin",

                renderNodeArticle(
                nodeId,
                articleNumber,
                fullArticle,
                nodeArticle,
                getProjectArticleLabels(nodeArticle.id)
            )
        );

    } else {

        children.insertAdjacentHTML(

                "beforeend",

            renderNodeArticle(
                nodeId,
                articleNumber,
                fullArticle,
                nodeArticle,
                getProjectArticleLabels(nodeArticle.id)
            )
        );

    }

    await saveNodeArticleOrder(
        nodeId
    );

    registerNodeArticleMenus(
        projectId
    );

    registerNodeArticleQuantityInputs(
        projectId
    );

    registerNodeArticleDragAndDrop(
        projectId
    );

    updateProjectNodeTotals();

    syncArticleListHeight();

}

async function loadNodeArticles(
    nodeId
) {

    const response =
        await fetch(

            `/api/projectNodeArticles/${nodeId}`

        );

    return await response.json();

}

function registerNodeToggles(
    projectId
) {

    document
        .querySelectorAll(
            ".node-toggle"
        )
        .forEach(toggle => {

        toggle.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                const wrapper =
                    toggle.closest(
                        ".project-node-wrapper"
                    );

                const children =
                    wrapper.querySelector(
                        ":scope > .project-node-children"
                    );

                if (!children || children.children.length === 0)
                    return;

                const isHidden =
                    children.style.display === "none";

                const nodeId =
                    getNodeIdKey(
                        toggle.dataset.id
                    );

                children.style.display =
                    isHidden
                        ? "block"
                        : "none";

                if (isHidden) {

                    collapsedNodes.delete(
                        nodeId
                    );

                } else {

                    collapsedNodes.add(
                        nodeId
                    );

                }

                toggle.textContent =
                    isHidden
                        ? "▼"
                        : "▶";

                saveCollapsedNodes(
                    projectId
                );

                syncArticleListHeight();

            }
        );

        });

}

function getCollapsibleProjectNodeIds(
    nodes = currentNodes,
    nodeArticles = currentNodeArticles
) {
    const nodeParentIds = new Set(
        nodes
            .filter(node => node.parentId !== null && node.parentId !== undefined)
            .map(node => String(node.parentId))
    );
    const articleParentIds = new Set(
        nodeArticles
            .filter(article => article.projectNodeId !== null && article.projectNodeId !== undefined)
            .map(article => String(article.projectNodeId))
    );

    const ids = new Set(
        nodes
            .filter(node =>
                nodeParentIds.has(String(node.id))
                || articleParentIds.has(String(node.id))
            )
            .map(node => String(node.id))
    );

    document
        .querySelectorAll("#project-tree .project-node-wrapper")
        .forEach(wrapper => {
            const node = wrapper.querySelector(":scope > .project-node");
            const children = wrapper.querySelector(":scope > .project-node-children");
            if (node && children?.children.length > 0) {
                ids.add(String(node.dataset.id));
            }
        });

    return ids;
}

function applyCollapsedProjectTreeState() {
    document
        .querySelectorAll("#project-tree .project-node-wrapper")
        .forEach(wrapper => {
            const node = wrapper.querySelector(":scope > .project-node");
            const children = wrapper.querySelector(":scope > .project-node-children");
            const toggle = wrapper.querySelector(":scope > .project-node .node-toggle");

            if (!node || !children || !toggle) {
                return;
            }

            if (children.children.length === 0) {
                children.style.display = "block";
                toggle.textContent = "";
                return;
            }

            const collapsed = collapsedNodes.has(String(node.dataset.id));
            children.style.display = collapsed ? "none" : "block";
            toggle.textContent = collapsed ? "▶" : "▼";
        });

    syncArticleListHeight();
}

function registerProjectTreeControls(
    projectId
) {
    const collapseAllButton = document.getElementById("collapse-all-project-nodes");
    const expandAllButton = document.getElementById("expand-all-project-nodes");

    if (!collapseAllButton || !expandAllButton) {
        return;
    }

    const setAllNodesCollapsed = collapsed => {
        collapsedNodes = collapsed
            ? getCollapsibleProjectNodeIds()
            : new Set();
        saveCollapsedNodes(projectId);
        applyCollapsedProjectTreeState();
    };

    collapseAllButton.addEventListener(
        "click",
        () => setAllNodesCollapsed(true)
    );
    expandAllButton.addEventListener(
        "click",
        () => setAllNodesCollapsed(false)
    );
}

function getArticleIcon(
    article = {}
) {

    // GridVis Standard and Expert packages use one light wordmark in every
    // project view, including the overview diagram.
    if (isGridVisArticle(article)) {
        return "/icons/gridvis-light.png";
    }

    if (article.productImageUrl) {
        return article.productImageUrl;
    }

    if (isDocumentArticle(article)) {
        return "/icons/article.png";
    }

    if (
        isCt24CableArticle(
            article
        )
    ) {

        return "/icons/article.png";

    }

    if (
        isCt24SensorArticle(
            article
        )
    ) {

        return "/icons/ct24-.png";

    }

    if (
        isDlArticle(
            article
        )
    ) {

        return "/icons/dl.png";

    }

    if (
        isCtAcRcmArticle(
            article
        )
    ) {

        return "/icons/ct-ac%20rcm.png";

    }

    if (
        isCtArticle(
            article
        )
    ) {

        return "/icons/ct-.png";

    }

    if (
        isGridVisArticle(
            article
        )
    ) {

        return "/icons/gridvis-light.png";

    }

    if (
        isRio3Article(
            article
        )
    ) {

        return "/icons/rio3.png";

    }

    if (
        isRd96Article(
            article
        )
    ) {

        return "/icons/rd96.png";

    }

    const primaryText =
        normalizeSearchText(
            [
                article.articleNumber,
                article.manufacturerType
            ]
                .filter(value =>
                    value !== null
                    &&
                    value !== undefined
                )
                .join(" ")
        );

    const matchingPrimaryRule =
        articleIconRules.find(rule =>
            rule.keywords.some(keyword =>
                primaryText.includes(
                    normalizeSearchText(
                        keyword
                    )
                )
            )
        );

    if (
        matchingPrimaryRule
    ) {

        return `/icons/${matchingPrimaryRule.icon}`;

    }

    const text =
        getArticleSearchText(
            article
        );

    const matchingFallbackRule =
        articleIconRules.find(rule =>
            rule.keywords.some(keyword =>
                text.includes(
                    normalizeSearchText(
                        keyword
                    )
                )
            )
        );

    if (
        matchingFallbackRule
    ) {

        return `/icons/${matchingFallbackRule.icon}`;

    }

    return "/icons/article.png";

}

function isDocumentArticle(
    article = {}
) {

    const text = getArticleSearchText(article, true);
    return /\b(?:broschure|brochure|prospekt|prospectus|flyer|katalog|catalog|manual|handbuch|bedienungsanleitung|datenblatt|datasheet|data sheet|dokument|document)\b/.test(text);

}

function isDlArticle(
    article = {}
) {

    return String(article.articleNumber ?? "")
        .trim()
        .toLowerCase()
        .startsWith("dl");

}

function isCt24CableArticle(
    article = {}
) {

    return /^150312[1-3]$/.test(
        String(article.articleNumber ?? "").trim()
    );

}

function isCt24SensorArticle(
    article = {}
) {

    return /^150312[4-9]$/.test(
        String(article.articleNumber ?? "").trim()
    );

}

function isCtArticle(
    article = {}
) {

    return [
        article.articleNumber,
        article.manufacturerType
    ].some(value =>
        String(value ?? "")
            .trim()
            .toLowerCase()
            .startsWith("ct-")
    );

}

function isCtAcRcmArticle(
    article = {}
) {

    return /^CT-AC\s+RCM\s+(?:A)?(?:35|80|110|140|150|210|310)N\b/i.test(
        String(article.manufacturerType ?? "").trim()
    );

}

function isGridVisArticle(
    article = {}
) {

    return String(article.manufacturerType ?? "")
        .trim()
        .toLowerCase()
        .includes("gridvis");

}

function isRio3Article(
    article = {}
) {

    return [
        article.articleNumber,
        article.manufacturerType
    ].some(value =>
        String(value ?? "")
            .trim()
            .toLowerCase()
            .startsWith("roi 3")
    );

}

function isRd96Article(
    article = {}
) {

    return String(article.articleNumber ?? "")
        .trim()
        ===
        "5231212";

}

function clearProjectNodeDropIndicators() {

    document
        .querySelectorAll(
            ".project-node.node-drag-over, .project-node.node-drop-inside, .project-node.node-drop-before, .project-node.node-drop-after"
        )
        .forEach(node => {

            node.classList.remove(
                "node-drag-over",
                "node-drop-inside",
                "node-drop-before",
                "node-drop-after"
            );

        });

}

function getProjectNodeDropMode(
    draggedNode,
    targetNode,
    event
) {

    const sameType =
        draggedNode.dataset.type
        ===
        targetNode.dataset.type;

    const canBecomeChild =
        getValidParentTypes(
            draggedNode.dataset.type
        ).includes(
            targetNode.dataset.type
        );

    const targetRect =
        targetNode.getBoundingClientRect();

    const edgeDrop =
        event.clientY
        <
        targetRect.top
        +
        targetRect.height * 0.3
        ||
        event.clientY
        >
        targetRect.bottom
        -
        targetRect.height * 0.3;

    if (
        !sameType
        &&
        canBecomeChild
        &&
        !edgeDrop
    ) {

        return "inside";

    }

    return event.clientY
        >
        targetRect.top
        +
        targetRect.height / 2
        ? "after"
        : "before";

}

function markProjectNodeDropTarget(
    targetNode,
    mode
) {

    clearProjectNodeDropIndicators();

    targetNode.classList.add(
        mode === "inside"
            ? "node-drop-inside"
            : mode === "before"
                ? "node-drop-before"
                : "node-drop-after"
    );

}

function registerProjectNodeDragAndDrop(
    projectId
) {

    document
        .querySelectorAll(
            ".project-node"
        )
        .forEach(node => {

            if (
                node.dataset.nodeDragRegistered
                ===
                "true"
            ) {

                return;

            }

            node.dataset.nodeDragRegistered =
                "true";

            node.addEventListener(
                "dragstart",
                event => {

                    if (
                        event.target.closest(
                            "button, .node-toggle, .project-node-menu"
                        )
                    ) {

                        event.preventDefault();

                        return;

                    }

                    closeProjectMenus();

                    const wrapper =
                        node.closest(
                            ".project-node-wrapper"
                        );

                    node.dataset.originalNodePosition =
                        getProjectNodePositionSignature(
                            wrapper
                        );

                    wrapper.classList.add(
                        "node-dragging"
                    );

                    event.dataTransfer.effectAllowed =
                        "move";

                    event.dataTransfer.setData(
                        "application/json",
                        JSON.stringify({
                            id:
                                node.dataset.id,
                            type:
                                node.dataset.type
                        })
                    );

                }
            );

            node.addEventListener(
                "dragend",
                async () => {

                    const wrapper =
                        node.closest(
                            ".project-node-wrapper"
                        );

                    const originalPosition =
                        node.dataset.originalNodePosition
                        ||
                        "";

                    delete node.dataset.originalNodePosition;

                    if (
                        wrapper
                        &&
                        originalPosition
                        &&
                        originalPosition
                        !==
                        getProjectNodePositionSignature(
                            wrapper
                        )
                    ) {

                        await saveProjectNodePosition(
                            wrapper,
                            projectId
                        );

                    }

                    document
                        .querySelectorAll(
                            ".project-node-wrapper.node-dragging, .project-node.node-drag-over, .project-node.node-drop-inside, .project-node.node-drop-before, .project-node.node-drop-after, .node-drag-target, .project-node.article-mixed-drop-target"
                        )
                        .forEach(element => {

                            element.classList.remove(
                                "node-dragging",
                                "node-drag-over",
                                "node-drop-inside",
                                "node-drop-before",
                                "node-drop-after",
                                "node-drag-target",
                                "article-mixed-drop-target"
                            );

                        });

                }
            );

            node.addEventListener(
                "dragover",
                event => {

                    const draggedWrapper =
                        document.querySelector(
                            ".project-node-wrapper.node-dragging"
                        );

                    if (!draggedWrapper) {

                        return;

                    }

                    const draggedNode =
                        draggedWrapper.querySelector(
                            ".project-node"
                        );

                    const targetWrapper =
                        node.closest(
                            ".project-node-wrapper"
                        );

                    if (
                        !draggedNode
                        ||
                        !canDropProjectNode(
                            draggedNode,
                            node
                        )
                    ) {

                        return;

                    }

                    event.preventDefault();

                    event.dataTransfer.dropEffect =
                        "move";

                    markProjectNodeDropTarget(
                        node,
                        getProjectNodeDropMode(
                            draggedNode,
                            node,
                            event
                        )
                    );

                }
            );

            node.addEventListener(
                "dragleave",
                event => {

                    if (
                        node.contains(
                            event.relatedTarget
                        )
                    ) {

                        return;

                    }

                    clearProjectNodeDropIndicators();

                }
            );

            node.addEventListener(
                "drop",
                event => {

                    const draggedWrapper =
                        document.querySelector(
                            ".project-node-wrapper.node-dragging"
                        );
                    const draggedNode =
                        draggedWrapper?.querySelector(
                            ":scope > .project-node"
                        );
                    const targetWrapper =
                        node.closest(
                            ".project-node-wrapper"
                        );

                    if (
                        draggedWrapper
                        &&
                        draggedNode
                        &&
                        targetWrapper
                        &&
                        canDropProjectNode(
                            draggedNode,
                            node
                        )
                    ) {

                        moveProjectNodeInDom(
                            draggedWrapper,
                            targetWrapper,
                            draggedNode,
                            node,
                            event
                        );

                    }

                    event.preventDefault();
                    event.stopPropagation();

                    clearProjectNodeDropIndicators();

                }
            );

            registerProjectNodeChildrenDragAndDrop(
                node,
                projectId
            );

        });

}

function registerProjectNodeChildrenDragAndDrop(
    node,
    projectId
) {

    const wrapper =
        node.closest(
            ".project-node-wrapper"
        );
    const children =
        wrapper?.querySelector(
            ":scope > .project-node-children"
        );

    if (
        !children
        ||
        children.dataset.nodeDragRegistered === "true"
    ) {

        return;

    }

    children.dataset.nodeDragRegistered = "true";

    children.addEventListener(
        "dragover",
        event => {

            const draggedArticle =
                document.querySelector(
                    ".node-article.dragging"
                );
            const targetNodeElement =
                event.target.closest?.(
                    ".project-node"
                );
            const targetWrapper =
                targetNodeElement?.closest(
                    ".project-node-wrapper"
                );

            if (
                !draggedArticle
                ||
                !targetNodeElement
                ||
                !targetWrapper
                ||
                targetWrapper.parentElement !== children
                ||
                !isProjectNodeEdgeDrop(
                    targetNodeElement,
                    event
                )
            ) {

                return;

            }

            event.preventDefault();
            event.stopPropagation();
            event.dataTransfer.dropEffect =
                "move";

            document
                .querySelectorAll(
                    ".article-mixed-drop-target"
                )
                .forEach(element =>
                    element.classList.remove(
                        "article-mixed-drop-target"
                    )
                );
            targetNodeElement.classList.add(
                "article-mixed-drop-target"
            );

        },
        true
    );

    children.addEventListener(
        "drop",
        async event => {

            const draggedArticle =
                document.querySelector(
                    ".node-article.dragging"
                );
            const targetNodeElement =
                event.target.closest?.(
                    ".project-node"
                );
            const targetWrapper =
                targetNodeElement?.closest(
                    ".project-node-wrapper"
                );

            if (
                !draggedArticle
                ||
                !targetNodeElement
                ||
                !targetWrapper
                ||
                targetWrapper.parentElement !== children
                ||
                !isProjectNodeEdgeDrop(
                    targetNodeElement,
                    event
                )
            ) {

                return;

            }

            event.preventDefault();
            event.stopPropagation();

            moveNodeArticleBeforeNode(
                draggedArticle,
                node,
                targetWrapper,
                targetNodeElement,
                event
            );

            await moveNodeArticleToMixedPositionAndSave(
                draggedArticle,
                node,
                projectId
            );

        },
        true
    );

    children.addEventListener(
        "dragover",
        event => {

            const targetArticle =
                event.target.closest?.(
                    ".node-article"
                );
            const draggedWrapper =
                document.querySelector(
                    ".project-node-wrapper.node-dragging"
                );

            if (
                !targetArticle
                ||
                targetArticle.parentElement !== children
                ||
                !draggedWrapper
            ) {

                return;

            }

            const draggedNode =
                draggedWrapper.querySelector(
                    ":scope > .project-node"
                );

            if (
                !draggedNode
                ||
                !canDropProjectNode(
                    draggedNode,
                    node
                )
            ) {

                return;

            }

            event.preventDefault();
            event.stopPropagation();
            event.dataTransfer.dropEffect =
                "move";

            document
                .querySelectorAll(
                    ".node-drag-target"
                )
                .forEach(element =>
                    element.classList.remove(
                        "node-drag-target"
                    )
                );
            targetArticle.classList.add(
                "node-drag-target"
            );
            node.classList.add(
                "node-drag-over"
            );

        }
    );

    children.addEventListener(
        "drop",
        event => {

            const targetArticle =
                event.target.closest?.(
                    ".node-article"
                );
            const draggedWrapper =
                document.querySelector(
                    ".project-node-wrapper.node-dragging"
                );
            const draggedNode =
                draggedWrapper?.querySelector(
                    ":scope > .project-node"
                );

            if (
                !targetArticle
                ||
                targetArticle.parentElement !== children
                ||
                !draggedWrapper
                ||
                !draggedNode
                ||
                !canDropProjectNode(
                    draggedNode,
                    node
                )
            ) {

                return;

            }

            event.preventDefault();
            event.stopPropagation();

            moveProjectNodeBeforeArticle(
                draggedWrapper,
                draggedNode,
                targetArticle,
                event
            );

        }
    );

}

function isProjectNodeEdgeDrop(
    targetNode,
    event
) {

    const targetRect =
        targetNode.getBoundingClientRect();

    return event.clientY
        <
        targetRect.top
        +
        targetRect.height * 0.3
        ||
        event.clientY
        >
        targetRect.bottom
        -
        targetRect.height * 0.3;

}

function canDropProjectNode(
    draggedNode,
    targetNode
) {

    if (
        draggedNode.dataset.id
        ===
        targetNode.dataset.id
    ) {

        return false;

    }

    const draggedWrapper =
        draggedNode.closest(
            ".project-node-wrapper"
        );

    const targetWrapper =
        targetNode.closest(
            ".project-node-wrapper"
        );

    if (
        draggedWrapper.contains(
            targetWrapper
        )
    ) {

        return false;

    }

    if (
        String(draggedNode.dataset.parentId ?? "")
        ===
        String(targetNode.dataset.parentId ?? "")
    ) {

        return true;

    }

    if (
        draggedNode.dataset.type
        ===
        targetNode.dataset.type
    ) {

        return true;

    }

    return getValidParentTypes(
        draggedNode.dataset.type
    ).includes(
        targetNode.dataset.type
    );

}

function moveProjectNodeInDom(
    draggedWrapper,
    targetWrapper,
    draggedNode,
    targetNode,
    event
) {

    const dropMode =
        getProjectNodeDropMode(
            draggedNode,
            targetNode,
            event
        );

    if (
        dropMode !== "inside"
    ) {

        const insertAfter =
            dropMode === "after";

        targetWrapper.parentElement.insertBefore(
            draggedWrapper,
            insertAfter
                ? targetWrapper.nextSibling
                : targetWrapper
        );

        draggedNode.dataset.parentId =
            getProjectNodeParentIdFromDom(
                draggedWrapper
            )
            ??
            "";

        return;

    }

    const targetChildren =
        targetWrapper.querySelector(
            ":scope > .project-node-children"
        );

    if (targetChildren) {

        targetChildren.appendChild(
            draggedWrapper
        );

        draggedNode.dataset.parentId =
            getProjectNodeParentIdFromDom(
                draggedWrapper
            )
            ??
            "";

    }

}

function moveProjectNodeBeforeArticle(
    draggedWrapper,
    draggedNode,
    targetArticle,
    event
) {

    const targetRect =
        targetArticle.getBoundingClientRect();
    const insertAfter =
        event.clientY
        >
        targetRect.top
        +
        targetRect.height / 2;

    targetArticle.parentElement.insertBefore(
        draggedWrapper,
        insertAfter
            ? targetArticle.nextSibling
            : targetArticle
    );

    draggedNode.dataset.parentId =
        getProjectNodeParentIdFromDom(
            draggedWrapper
        )
        ??
        "";

}

function getValidParentTypes(
    type
) {

    switch(type) {

        case "building":
            return [];

        case "generalPosition":
            return ["building", "panel", "field"];

        case "panel":
            return ["building"];

        case "field":
            return ["panel"];

        case "meter":
            return ["building", "panel", "field", "generalPosition"];

        default:
            return [];

    }

}

function getProjectNodeParentIdFromDom(
    nodeWrapper
) {

    const parentWrapper =
        nodeWrapper
            .parentElement
            .closest(
                ".project-node-wrapper"
            );

    return parentWrapper
        ? parentWrapper.querySelector(
            ":scope > .project-node"
        ).dataset.id
        : null;

}

function getProjectNodePositionSignature(
    nodeWrapper
) {

    if (!nodeWrapper) {

        return "";

    }

    const siblingContainer =
        nodeWrapper.parentElement;

    const parentId =
        getProjectNodeParentIdFromContainer(
            siblingContainer
        )
        ??
        "";

    const items =
        getProjectNodeMixedChildrenFromContainer(
            siblingContainer
        ).map(item => ({
            type: item.type,
            id: item.id
        }));

    return JSON.stringify({
        parentId,
        items
    });

}

function getProjectNodeMixedChildren(
    nodeWrapper
) {

    return getProjectNodeMixedChildrenFromContainer(
        nodeWrapper?.querySelector(
            ":scope > .project-node-children"
        )
    );

}

function getProjectNodeMixedChildrenFromContainer(
    container
) {

    const children =
        container;

    if (!children) {

        return [];

    }

    return Array.from(
        children.children || []
    )
        .map(element => {

            if (
                element.classList.contains(
                    "project-node-wrapper"
                )
            ) {

                return {
                    type: "node",
                    id:
                        element.querySelector(
                            ":scope > .project-node"
                        )?.dataset.id
                };

            }

            if (
                element.classList.contains(
                    "node-article"
                )
            ) {

                return {
                    type: "article",
                    id: element.dataset.id
                };

            }

            return null;

        })
        .filter(item => item?.id);

}

function getProjectNodeParentIdFromContainer(
    container
) {

    if (!container || container.id === "project-tree") {

        return null;

    }

    return container
        .closest(
            ".project-node-wrapper"
        )
        ?.querySelector(
            ":scope > .project-node"
        )
        ?.dataset.id
        ??
        null;

}

async function saveProjectNodePosition(
    nodeWrapper,
    projectId
) {

    const node =
        nodeWrapper.querySelector(
            ":scope > .project-node"
        );

    const siblingContainer =
        nodeWrapper.parentElement;

    const parentId =
        getProjectNodeParentIdFromContainer(
            siblingContainer
        );

    const items =
        getProjectNodeMixedChildrenFromContainer(
            siblingContainer
        );
    const siblings =
        items
            .filter(item => item.type === "node")
            .map(item => item.id);

    const sortOrder =
        items.findIndex(item =>
            item.type === "node"
            &&
            String(item.id)
            ===
            String(node.dataset.id)
        );

    const currentNode =
        currentNodes.find(item =>
            String(item.id)
            ===
            String(node.dataset.id)
        );

    if (currentNode) {

        currentNode.parentId =
            parentId;

        currentNode.sortOrder =
            sortOrder;

    }

    items.forEach((mixedItem, index) => {

        if (mixedItem.type === "article") {

            const nodeArticle =
                currentNodeArticles.find(article =>
                    String(article.id)
                    ===
                    String(mixedItem.id)
                );

            if (nodeArticle) {

                nodeArticle.projectNodeId =
                    parentId;
                nodeArticle.sortOrder =
                    index;

            }

            return;

        }

        const sibling =
            currentNodes.find(item =>
                String(item.id)
                ===
                String(mixedItem.id)
            );

        if (sibling) {

            sibling.parentId =
                parentId;

            sibling.sortOrder =
                index;

        }

    });

    try {

        const response =
            await fetch(

                `/api/projectNodes/${node.dataset.id}/move`,

                {

                    method: "PATCH",

                    keepalive: true,

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({
                        parentId,
                        sortOrder,
                        siblings,
                        items
                    })

                }

            );

        if (!response.ok) {

            throw new Error(
                "Position konnte nicht gespeichert werden."
            );

        }

        const updatedNode =
            await response.json();

        updateCurrentNode(
            updatedNode
        );

    } catch (error) {

        console.error(
            error
        );

        refreshProjectTree(
            projectId
        );

    }

    updateProjectNodeTotals();

    syncArticleListHeight();

}

function registerProjectNodeMenus(
    projectId
) {

    document
        .querySelectorAll(
            ".project-node"
        )
        .forEach(node => {

            if (
                node.dataset.nodeMenuRegistered
                ===
                "true"
            ) {

                return;

            }

            node.dataset.nodeMenuRegistered =
                "true";

            const menuButton =
                node.querySelector(
                    ".project-node-menu-button"
                );

            const menuOptions =
                node.querySelector(
                    ".project-node-menu-options"
                );

            if (
                !menuButton
                ||
                !menuOptions
            ) {

                return;

            }

            menuButton.addEventListener(
                "click",
                event => {

                    event.stopPropagation();

                    closeProjectMenus(
                        menuOptions
                    );

                    menuOptions.classList.toggle(
                        "open"
                    );

                }
            );

            menuOptions.addEventListener(
                "click",
                async event => {

                    event.stopPropagation();

                    const actionButton =
                        event.target.closest(
                            "button"
                        );

                    if (!actionButton) {

                        return;

                    }

                    const action =
                        actionButton.dataset.action;

                    if (action === "label-template-menu") {
                        menuOptions
                            .querySelectorAll(".project-menu-submenu.open")
                            .forEach(submenu => submenu.classList.remove("open"));
                        actionButton
                            .closest(".project-menu-submenu")
                            ?.classList.add("open");
                        return;
                    }

                    menuOptions.classList.remove(
                        "open"
                    );

                    const nodeId =
                        node.dataset.id;

                    if (action === "create-label-template") {
                        const created = await openProjectLabelTemplateEditor({
                            initialLabels: currentProjectNodeLabels.filter(label =>
                                String(label.projectNodeId) === String(nodeId)
                            )
                        });
                        if (created) {
                            await refreshProjectTree(projectId);
                        }
                        return;
                    }

                    if (action === "apply-label-template") {
                        const applied = await applyProjectLabelTemplate({
                            templateId: actionButton.dataset.templateId,
                            existingLabels: currentProjectNodeLabels.filter(label =>
                                String(label.projectNodeId) === String(nodeId)
                            ),
                            saveUrl: `/api/projectNodeLabels/node/${nodeId}`,
                            onSaved: labels => {
                                currentProjectNodeLabels = currentProjectNodeLabels
                                    .filter(label => String(label.projectNodeId) !== String(nodeId))
                                    .concat(labels);
                            }
                        });
                        if (applied) {
                            await refreshProjectTree(projectId);
                        }
                        return;
                    }

                    if (action === "add-node") {

                        const nodeType =
                            actionButton.dataset.nodeType;
                        const defaults =
                            getNodeCreationDefaults(nodeType);

                        if (!defaults.name) {

                            return;

                        }

                        const name =
                            await openProjectModal({
                                title: defaults.label,
                                label: i18n.t("project.positionName"),
                                value: defaults.name
                            });

                        if (name === null) {

                            return;

                        }

                        await createProjectNode({
                            projectId,
                            parentId: nodeId,
                            type: nodeType,
                            name:
                                name.trim()
                                ||
                                defaults.name
                        });

                        await refreshProjectTree(
                            projectId
                        );

                        return;

                    }

                    if (action === "labels") {
                        const currentNode = currentNodes.find(item =>
                            String(item.id) === String(nodeId)
                        );
                        if (!currentNode) {
                            return;
                        }
                        await openProjectNodeLabelsModal({
                            projectId,
                            node: currentNode
                        });
                        await refreshProjectTree(projectId);
                        return;
                    }

                    if (action === "properties") {

                        const currentNode =
                            currentNodes.find(item =>
                                String(item.id) === String(nodeId)
                            );

                        const properties =
                            node.dataset.type === "meter"
                                ? await openMeterPropertiesModal(currentNode ?? {})
                                : await openProjectNodeColorModal(currentNode ?? {});

                        if (properties === null) {

                            return;

                        }

                        const updatedNode =
                            await updateProjectNode(
                                nodeId,
                                properties
                            );

                        updateCurrentNode(updatedNode);

                        return;

                    }

                    if (action === "position-name") {

                        const currentName =
                            node
                                .querySelector(
                                    ".project-node-name"
                                )
                                ?.textContent
                                .trim()
                            ||
                            "";

                        const name =
                            await openProjectModal({
                                title: i18n.t("project.positionName"),
                                label: i18n.t("project.positionName"),
                                value: currentName
                            });

                        if (name === null) {

                            return;

                        }

                        const updatedNode =
                            await updateProjectNode(
                                nodeId,
                                {
                                    name:
                                        name.trim()
                                }
                            );

                        updateCurrentNode(
                            updatedNode
                        );

                        const nameElement =
                            node.querySelector(
                                ".project-node-name"
                            );

                        if (nameElement) {

                            nameElement.textContent =
                                updatedNode.name;

                        }

                        return;

                    }

                    if (action === "duplicate") {

                        await waitForPendingNodeArticleQuantities();

                        await waitForPendingNodeArticleOrders();

                        await fetch(

                            `/api/projectNodes/${nodeId}/duplicate`,

                            {
                                method: "POST",

                                headers: {

                                    "Content-Type":
                                        "application/json"

                                },

                                body: JSON.stringify({
                                    copySuffix:
                                        i18n.t("project.copySuffix")
                                })
                            }

                        );

                        await refreshProjectTree(
                            projectId
                        );

                        return;

                    }

                    if (action === "delete") {

                        await waitForPendingNodeArticleQuantities();

                        await fetch(

                            `/api/projectNodes/${nodeId}`,

                            {
                                method: "DELETE"
                            }

                        );

                        await refreshProjectTree(
                            projectId
                        );

                    }

                }
            );

        });

}

function closeProjectMenus(
    exceptMenu = null
) {

    document
        .querySelectorAll(
            ".node-article-menu-options.open, .project-node-menu-options.open, .project-menu-submenu.open"
        )
        .forEach(openMenu => {

            if (openMenu !== exceptMenu) {

                openMenu.classList.remove(
                    "open"
                );

            }

        });

}

function registerNodeArticleMenus(
    projectId
) {

    document
        .querySelectorAll(
            ".node-article"
        )
        .forEach(article => {

            if (
                article.dataset.menuRegistered
                ===
                "true"
            ) {

                return;

            }

            article.dataset.menuRegistered =
                "true";

            const menuButton =
                article.querySelector(
                    ".node-article-menu-button"
                );

            const menuOptions =
                article.querySelector(
                    ".node-article-menu-options"
                );

            if (
                !menuButton
                ||
                !menuOptions
            ) {

                return;

            }

            menuButton.addEventListener(
                "click",
                event => {

                    event.stopPropagation();

                    closeProjectMenus(
                        menuOptions
                    );

                    menuOptions.classList.toggle(
                        "open"
                    );

                }
            );

            menuOptions.addEventListener(
                "click",
                async event => {

                    event.stopPropagation();

                    const actionButton =
                        event.target.closest(
                            "button"
                        );

                    if (!actionButton) {

                        return;

                    }

                    const action =
                        actionButton.dataset.action;

                    if (action === "label-template-menu") {
                        menuOptions
                            .querySelectorAll(".project-menu-submenu.open")
                            .forEach(submenu => submenu.classList.remove("open"));
                        actionButton
                            .closest(".project-menu-submenu")
                            ?.classList.add("open");
                        return;
                    }

                    menuOptions.classList.remove(
                        "open"
                    );

                    const positionId =
                        article.dataset.id;

                    if (!positionId) {

                        return;

                    }

                    if (action === "article-info") {
                        showArticleInfoCard(
                            article,
                            article.querySelector(".article-info-button")
                        );
                        return;
                    }

                    if (action === "create-label-template") {
                        const created = await openProjectLabelTemplateEditor({
                            initialLabels: currentProjectArticleLabels.filter(label =>
                                String(label.projectNodeArticleId) === String(positionId)
                            )
                        });
                        if (created) {
                            await refreshProjectTree(projectId);
                        }
                        return;
                    }

                    if (action === "apply-label-template") {
                        const applied = await applyProjectLabelTemplate({
                            templateId: actionButton.dataset.templateId,
                            existingLabels: currentProjectArticleLabels.filter(label =>
                                String(label.projectNodeArticleId) === String(positionId)
                            ),
                            saveUrl: `/api/projectArticleLabels/article/${positionId}`,
                            onSaved: labels => {
                                currentProjectArticleLabels = currentProjectArticleLabels
                                    .filter(label => String(label.projectNodeArticleId) !== String(positionId))
                                    .concat(labels);
                            }
                        });
                        if (applied) {
                            await refreshProjectTree(projectId);
                        }
                        return;
                    }

                    if (action === "labels") {
                        const currentPosition =
                            currentNodeArticles.find(item =>
                                String(item.id) === String(positionId)
                            ) ?? {};
                        await openProjectArticleLabelsModal({
                            projectId,
                            article: currentPosition
                        });
                        await refreshProjectTree(projectId);
                        return;
                    }

                    if (action === "properties") {

                        const currentPosition =
                            currentNodeArticles.find(item =>
                                String(item.id) === String(positionId)
                            ) ?? {};

                        const properties =
                            await openArticlePropertiesModal(currentPosition);

                        if (properties === null) {

                            return;

                        }

                        const updatedNodeArticle =
                            await updateNodeArticlePosition(positionId, properties);

                        updateNodeArticleElement(article, updatedNodeArticle, projectId);

                        return;

                    }

                    if (action === "replace-article-number") {

                        await waitForPendingNodeArticleQuantities();

                        const currentPosition =
                            currentNodeArticles.find(item =>
                                String(item.id) === String(positionId)
                            ) ?? {};

                        const replacementArticleNumber =
                            await openArticleReplacementModal({
                                currentArticleNumber:
                                    currentPosition.articleNumber ?? ""
                            });

                        if (replacementArticleNumber === null) {

                            return;

                        }

                        const normalizedArticleNumber =
                            replacementArticleNumber.trim();

                        if (!normalizedArticleNumber) {

                            await showAlert(
                                i18n.t("project.articleNumberRequired"),
                                {
                                    title: i18n.t("project.replaceArticleNumber")
                                }
                            );

                            return;

                        }

                        if (
                            normalizedArticleNumber
                            ===
                            String(currentPosition.articleNumber)
                        ) {

                            return;

                        }

                        if (!getCurrentArticleByNumber(normalizedArticleNumber)) {

                            await showAlert(
                                i18n.t("project.articleNumberNotFound")
                                    .replace("{number}", normalizedArticleNumber),
                                {
                                    title: i18n.t("project.replaceArticleNumber")
                                }
                            );

                            return;

                        }

                        try {

                            const updatedNodeArticle =
                                await updateNodeArticlePosition(
                                    positionId,
                                    {
                                        articleNumber:
                                            normalizedArticleNumber
                                    }
                                );

                            updateNodeArticleElement(
                                article,
                                updatedNodeArticle,
                                projectId
                            );

                        } catch (error) {

                            await showAlert(
                                error.message,
                                {
                                    title: i18n.t("project.replaceArticleNumber")
                                }
                            );

                        }

                        return;

                    }

                    if (action === "position-name") {

                        const currentName =
                            article
                                .querySelector(
                                    ".node-article-position-name"
                                )
                                ?.textContent
                                .trim()
                            ||
                            "";

                        const positionName =
                            await openProjectModal({
                                title: i18n.t("project.positionName"),
                                label: i18n.t("project.positionName"),
                                value: currentName
                            });

                        if (positionName === null) {

                            return;

                        }

                        const updatedNodeArticle =
                            await updateNodeArticlePosition(
                                positionId,
                                {
                                    positionName:
                                        positionName.trim()
                                }
                            );

                        updateNodeArticleElement(
                            article,
                            updatedNodeArticle,
                            projectId
                        );

                        return;

                    }

                    if (action === "duplicate") {

                        await duplicateNodeArticle(
                            article,
                            projectId
                        );

                        return;

                    }

                    if (action === "delete") {

                        await waitForPendingNodeArticleQuantities();

                        await fetch(

                            `/api/projectNodeArticles/${positionId}`,

                            {
                                method: "DELETE"
                            }

                        );

                        removeCurrentNodeArticle(
                            positionId
                        );

                        article.remove();

                        updateProjectNodeTotals();

                        syncArticleListHeight();

                    }

                }
            );

        });

}

function registerNodeArticleQuantityInputs(
    projectId
) {

    document
        .querySelectorAll(
            ".node-article-quantity-input"
        )
        .forEach(input => {

            if (
                input.dataset.quantityRegistered
                ===
                "true"
            ) {

                return;

            }

            input.dataset.quantityRegistered =
                "true";

            const article =
                input.closest(
                    ".node-article"
                );

            const saveQuantity =
                async () => {

                    const quantity =
                        Number(input.value);

                    if (
                        !Number.isInteger(quantity)
                        ||
                        quantity <= 0
                    ) {

                        input.value =
                            article?.dataset.quantity
                            ||
                            "1";

                        await showAlert(
                            i18n.t("project.quantityValidation")
                        );

                        return;

                    }

                    if (
                        String(quantity)
                        ===
                        article.dataset.quantity
                    ) {

                        return;

                    }

                    const request =
                        updateNodeArticlePosition(
                            article.dataset.id,
                            { quantity }
                        )
                            .then(updatedNodeArticle => {

                                updateNodeArticleElement(
                                    article,
                                    updatedNodeArticle,
                                    projectId
                                );

                            });

                    pendingNodeArticleQuantityRequests.add(
                        request
                    );

                    try {

                        await request;

                    } finally {

                        pendingNodeArticleQuantityRequests.delete(
                            request
                        );

                    }

                };

            input.addEventListener(
                "click",
                event => event.stopPropagation()
            );

            input.addEventListener(
                "keydown",
                event => {

                    event.stopPropagation();

                    if (event.key === "Enter") {

                        event.preventDefault();
                        input.blur();

                    }

                }
            );

            input.addEventListener(
                "change",
                saveQuantity
            );

        });

}

function registerNodeArticleInfoCards() {

    hideArticleInfoCard(true);

    if (view.dataset.articleInfoCardsRegistered === "true") {

        return;

    }

    view.dataset.articleInfoCardsRegistered = "true";

    view.addEventListener("click", event => {
        const infoButton = event.target.closest?.(".article-info-button");
        if (!infoButton) return;

        const articleElement = infoButton.closest(
            ".node-article, .project-article, .project-article-favorite"
        );
        if (!articleElement) return;

        event.preventDefault();
        event.stopPropagation();

        if (
            activeArticleInfoCard?.dataset.infoTargetKey
            === getArticleInfoTargetKey(articleElement)
        ) {
            hideArticleInfoCard(true);
            return;
        }

        showArticleInfoCard(articleElement, infoButton);
    });

    document.addEventListener("pointerdown", event => {
        if (!activeArticleInfoCard) return;
        if (activeArticleInfoCard.contains(event.target)) return;
        if (event.target.closest?.(".article-info-button")) return;
        hideArticleInfoCard(true);
    });

    view.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            hideArticleInfoCard(true);

        }

    });

}

function getArticleInfoTargetKey(
    articleElement
) {

    if (articleElement.dataset.id) {

        return `position:${articleElement.dataset.id}`;

    }

    return `article:${articleElement.dataset.articleNumber}`;

}

function hideArticleInfoCard(immediately = false) {

    if (!activeArticleInfoCard) return;

    const card = activeArticleInfoCard;
    activeArticleInfoCard = null;

    if (immediately) {

        card.remove();
        document
            .querySelectorAll(".article-info-button[aria-expanded='true']")
            .forEach(button => {
                button.setAttribute("aria-expanded", "false");
                button.setAttribute("title", i18n.t("project.openArticleInfo"));
                button.setAttribute("aria-label", i18n.t("project.openArticleInfo"));
            });
        return;

    }

    card.classList.remove("visible");
    document
        .querySelectorAll(".article-info-button[aria-expanded='true']")
        .forEach(button => {
            button.setAttribute("aria-expanded", "false");
            button.setAttribute("title", i18n.t("project.openArticleInfo"));
            button.setAttribute("aria-label", i18n.t("project.openArticleInfo"));
        });
    setTimeout(() => card.remove(), 120);

}

function showArticleInfoCard(
    articleElement,
    triggerElement
) {

    if (!articleElement.isConnected) return;

    const articleNumber = articleElement.dataset.articleNumber;
    const article = currentArticles.find(item =>
        String(item.articleNumber) === String(articleNumber)
    );
    const nodeArticle = articleElement.dataset.id
        ? currentNodeArticles.find(item =>
            String(item.id) === String(articleElement.dataset.id)
        )
        : null;

    if (!article) return;

    hideArticleInfoCard(true);

    const quantity = Number(nodeArticle?.quantity) || 1;
    const isProjectPosition = Boolean(nodeArticle);
    const listPrice = Number(article.listPrice);
    const specialDiscount = getSpecialDiscountPercent(
        nodeArticle?.specialDiscount
    );
    const specialPrice = getSpecialPrice(nodeArticle?.specialPrice);
    const discount = getArticleDiscountPercent(
        article,
        currentProjectCustomer,
        nodeArticle
    );
    const discountedUnitPrice = getStructureArticleUnitPrice(
        article,
        nodeArticle
    );
    const currency = article.listPriceCurrency || "EUR";
    const origin = [article.originCountry, article.originRegion]
        .filter(Boolean)
        .join(" / ");
    const gridVisItems = article.gridVisItems;
    const rows = [
        ...(isProjectPosition
            ? [[i18n.t("project.quantity"), formatQuantity(quantity)]]
            : []),
        [i18n.t("articles.price"), formatArticleInfoPrice(listPrice, currency)],
        [i18n.t("articles.discountGroup"), article.discountGroup],
        ...(isProjectPosition && specialDiscount !== null
            ? [[i18n.t("project.specialDiscount"), `${formatQuantity(specialDiscount)} %`]]
            : []),
        ...(isProjectPosition && specialPrice !== null
            ? [[i18n.t("project.specialPrice"), formatArticleInfoPrice(specialPrice, currency)]]
            : []),
        [i18n.t("project.discount"), discount ? `${formatQuantity(discount)} %` : ""],
        [i18n.t("project.discountedPrice"), formatArticleInfoPrice(discountedUnitPrice, currency)],
        ...(isProjectPosition
            ? [[i18n.t("project.totalPrice"), formatArticleInfoPrice(
                discountedUnitPrice === null ? null : discountedUnitPrice * quantity,
                currency
            )]]
            : []),
        [i18n.t("articles.gridVisItems"), gridVisItems === null || gridVisItems === undefined
            ? ""
            : `${formatQuantity(gridVisItems)} / ${i18n.t("project.unit")}`],
        [i18n.t("articles.manufacturer"), article.manufacturerName],
        [i18n.t("articles.quantityUnit"), article.quantityUnit],
        [i18n.t("articles.ean"), article.ean],
        [i18n.t("articles.origin"), origin],
        [i18n.t("articles.intrastatNumber"), article.intrastatNumber],
        [i18n.t("articles.salesforceFamily"), article.salesforceFamily],
        [i18n.t("articles.productType"), article.salesforceProductType],
        [i18n.t("articles.salesforceSalesStatus"), article.salesforceSalesStatus],
        [i18n.t("articles.discontinuationDate"), formatSalesforceDate(article.salesforceDiscontinuationDate)]
    ].filter(([, value]) => value !== "" && value !== null && value !== undefined);

    const card = document.createElement("aside");
    card.className = "node-article-info-card";
    card.dataset.infoTargetKey =
        getArticleInfoTargetKey(articleElement);
    card.dataset.articleNumber =
        articleElement.dataset.articleNumber;
    card.setAttribute("role", "dialog");
    card.innerHTML = `
        <div class="node-article-info-content">
            <div class="node-article-info-header">
                <img src="${getArticleIcon(article)}" alt="">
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
    document
        .querySelectorAll(".article-info-button[aria-expanded='true']")
        .forEach(button => button.setAttribute("aria-expanded", "false"));
    triggerElement
        ?.setAttribute("aria-expanded", "true");
    triggerElement
        ?.setAttribute("title", i18n.t("project.closeArticleInfo"));
    triggerElement
        ?.setAttribute("aria-label", i18n.t("project.closeArticleInfo"));
    positionArticleInfoCard(
        card,
        articleElement,
        triggerElement
    );
    requestAnimationFrame(() => card.classList.add("visible"));

}

function formatSalesforceDate(value) {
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

function formatArticleInfoPrice(value, currency) {

    if (
        value === null
        || value === undefined
        || value === ""
        || !Number.isFinite(Number(value))
    ) return "";

    return Number(value).toLocaleString(
        i18n.getCurrentLanguage(),
        {
            style: "currency",
            currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );

}

function positionArticleInfoCard(
    card,
    articleElement,
    triggerElement = null
) {

    const margin = 12;
    const anchorElement = triggerElement?.getBoundingClientRect
        ? triggerElement
        : articleElement;
    const anchor = anchorElement.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const maxLeft = Math.max(
        margin,
        window.innerWidth - cardRect.width - margin
    );
    const maxTop = Math.max(
        margin,
        window.innerHeight - cardRect.height - margin
    );
    const clampLeft = value => Math.min(
        Math.max(margin, value),
        maxLeft
    );
    const clampTop = value => Math.min(
        Math.max(margin, value),
        maxTop
    );
    const rightPosition = anchor.right + margin;
    const leftPosition = anchor.left - cardRect.width - margin;
    const fitsRight = rightPosition <= maxLeft;
    const fitsLeft = leftPosition >= margin;
    const edgeOpensToRight = fitsRight || !fitsLeft;
    const edgeLeft = clampLeft(edgeOpensToRight ? rightPosition : leftPosition);
    const edgeTop = clampTop(
        anchor.top + anchor.height / 2 - cardRect.height / 2
    );
    const edgeAnchorY = anchor.top + anchor.height / 2;

    card.classList.toggle(
        "edge-positioned",
        !fitsRight && !fitsLeft
    );
    const edgeAnchorOffset = Math.min(
        Math.max(18, edgeAnchorY - edgeTop),
        Math.max(18, cardRect.height - 18)
    );

    card.classList.toggle("opens-right", edgeOpensToRight);
    card.classList.toggle("opens-left", !edgeOpensToRight);
    card.style.setProperty("--article-info-anchor-y", `${edgeAnchorOffset}px`);
    card.style.left = `${edgeLeft}px`;
    card.style.top = `${edgeTop}px`;

}

function registerNodeArticleDragAndDrop(
    projectId
) {

    document
        .querySelectorAll(
            ".node-article"
        )
        .forEach(article => {

            if (
                article.dataset.dragRegistered
                ===
                "true"
            ) {

                return;

            }

            article.dataset.dragRegistered =
                "true";

            article.addEventListener(
                "dragstart",
                event => {

                    const activeQuantityInput =
                        document.activeElement?.matches?.(
                            ".node-article-quantity-input"
                        )
                            ? document.activeElement
                            : null;

                    activeQuantityInput?.blur();

                    const nodeId =
                        article.dataset.nodeId;

                    closeProjectMenus();

                    article.classList.add(
                        "dragging"
                    );

                    article.dataset.originalNodeId =
                        nodeId;

                    article.dataset.originalOrder =
                        getNodeArticleOrderSignature(
                            nodeId
                        );

                    event.dataTransfer.effectAllowed =
                        "move";

                    event.dataTransfer.setData(
                        "text/plain",
                        JSON.stringify({
                            id:
                                article.dataset.id,
                            nodeId:
                                article.dataset.nodeId
                        })
                    );

                }
            );

            article.addEventListener(
                "dragend",
                async () => {

                    const nodeId =
                        article.dataset.nodeId;

                    const originalNodeId =
                        article.dataset.originalNodeId
                        ||
                        nodeId;

                    const originalOrder =
                        article.dataset.originalOrder
                        ||
                        "";

                    const wasDropHandled =
                        article.dataset.dropHandled
                        ===
                        "true";

                    article.classList.remove(
                        "dragging"
                    );

                    document
                        .querySelectorAll(
                            ".node-article.drag-over"
                        )
                        .forEach(item => {

                            item.classList.remove(
                                "drag-over"
                            );

                        });

                    clearArticleDropIndicators();

                    delete article.dataset.dropHandled;
                    delete article.dataset.originalOrder;
                    delete article.dataset.originalNodeId;

                    if (wasDropHandled) {

                        return;

                    }

                    if (
                        originalNodeId
                        !==
                        nodeId
                    ) {

                        await updateNodeArticlePosition(
                            article.dataset.id,
                            {
                                projectNodeId:
                                    nodeId,
                                sortOrder:
                                    getNodeArticleIndex(
                                        article
                                    )
                            }
                        );

                        await Promise.all([
                            saveNodeArticleOrder(
                                originalNodeId
                            ),
                            saveNodeArticleOrder(
                                nodeId
                            )
                        ]);

                        updateProjectNodeTotals();
                        syncArticleListHeight();

                        return;

                    }

                    if (
                        originalOrder
                        &&
                        originalOrder
                        !==
                        getNodeArticleOrderSignature(
                            nodeId
                        )
                    ) {

                        await saveNodeArticleOrder(
                            nodeId
                        );

                    }

                }
            );

            article.addEventListener(
                "dragover",
                event => {

                    const draggedArticle =
                        document.querySelector(
                            ".node-article.dragging"
                        );

                    const articleNumber =
                        getDraggedArticleNumber(event);

                    if (
                        draggedArticle
                        &&
                        draggedArticle === article
                    ) {

                        return;

                    }

                    if (!draggedArticle && !articleNumber) {

                        return;

                    }

                    if (
                        articleSwapMode
                        &&
                        draggedArticle
                    ) {

                        return;

                    }

                    event.preventDefault();
                    event.stopPropagation();

                    event.dataTransfer.dropEffect =
                        draggedArticle
                            ? "move"
                            : "copy";

                    clearArticleDropIndicators();

                    if (articleSwapMode) {

                        markNodeArticleSwapTarget(
                            article
                        );

                        return;

                    }

                    const articleRect =
                        article.getBoundingClientRect();

                    const insertAfter =
                        event.clientY
                        >
                        articleRect.top
                        +
                        articleRect.height / 2;

                    markNodeArticleDropPosition(
                        article,
                        insertAfter
                    );

                    if (!draggedArticle) {

                        return;

                    }

                    const targetNodeId =
                        article.dataset.nodeId;

                    draggedArticle.dataset.nodeId =
                        targetNodeId;

                    insertElementBeforeIfChanged(
                        article.parentElement,
                        draggedArticle,
                        insertAfter
                            ? article.nextSibling
                            : article
                    );

                }
            );

            article.addEventListener(
                "dragleave",
                () => {

                    article.classList.remove(
                        "drag-over",
                        "article-drop-before",
                        "article-drop-after",
                        "article-swap-over"
                    );

                }
            );

            article.addEventListener(
                "drop",
                async event => {

                    const draggedArticle =
                        document.querySelector(
                            ".node-article.dragging"
                        );

                    const articleNumber =
                        getDraggedArticleNumber(event);

                    if (
                        !draggedArticle
                        &&
                        !articleNumber
                    ) {

                        return;

                    }

                    if (
                        draggedArticle
                        ===
                        article
                    ) {

                        return;

                    }

                    if (
                        articleSwapMode
                        &&
                        draggedArticle
                    ) {

                        return;

                    }

                    event.preventDefault();
                    event.stopPropagation();

                    const insertAfter =
                        article.classList.contains(
                            "article-drop-after"
                        )
                        ||
                        event.clientY
                        >
                        article.getBoundingClientRect().top
                        +
                        article.getBoundingClientRect().height / 2;

                    clearArticleDropIndicators();

                    if (articleSwapMode) {

                        await replaceNodeArticleWithArticleNumber(
                            article,
                            articleNumber,
                            projectId
                        );

                        return;

                    }

                    if (draggedArticle) {

                        await moveNodeArticleToArticleAndSave(
                            draggedArticle,
                            article,
                            insertAfter,
                            projectId
                        );

                        return;

                    }

                    const fullArticle =
                        getCurrentArticleByNumber(
                            articleNumber
                        );

                    if (!fullArticle) {

                        return;

                    }

                    await addArticleToNode(
                        article.dataset.nodeId,
                        articleNumber,
                        fullArticle,
                        projectId,
                        insertAfter
                            ? getNodeArticleIndex(article) + 1
                            : getNodeArticleIndex(article)
                    );

                    syncArticleListHeight();

                }
            );

        });

    registerNodeArticleDropTargets(
        projectId
    );

}

function registerNodeArticleDropTargets(
    projectId
) {

    document
        .querySelectorAll(
            ".project-node"
        )
        .forEach(node => {

            const dropTarget =
                node.closest(
                    ".project-node-wrapper"
                );

            if (!dropTarget) {

                return;

            }

            if (
                dropTarget.dataset.nodeArticleDropRegistered
                ===
                "true"
            ) {

                return;

            }

            dropTarget.dataset.nodeArticleDropRegistered =
                "true";

            dropTarget.addEventListener(
                "dragover",
                event => {

                    const draggedArticle =
                        document.querySelector(
                            ".node-article.dragging"
                        );

                    if (!draggedArticle) {

                        return;

                    }

                    if (
                        event.target.closest(
                            ".project-node-wrapper"
                        )
                        !==
                        dropTarget
                    ) {

                        return;

                    }

                    const articleChildren =
                        getDirectNodeArticleChildren(
                            dropTarget
                        );

                    if (
                        !articleSwapMode
                        &&
                        isDirectNodeArticleChildrenTarget(
                            event,
                            articleChildren
                        )
                    ) {

                        const placement =
                            getNodeArticleDropPlacement(
                                articleChildren,
                                event,
                                draggedArticle
                            );

                        event.preventDefault();
                        event.stopPropagation();
                        event.dataTransfer.dropEffect =
                            "move";
                        clearArticleDropIndicators();
                        placeNodeArticleAtDropPlacement(
                            draggedArticle,
                            node.dataset.id,
                            articleChildren,
                            placement
                        );

                        if (placement.targetArticle) {

                            markNodeArticleDropPosition(
                                placement.targetArticle,
                                placement.insertAfter
                            );

                        } else {

                            markNodeArticleDropTarget(
                                node
                            );

                        }

                        return;

                    }

                    if (
                        articleSwapMode
                        ||
                        event.target.closest(
                            ".node-article"
                        )
                    ) {

                        return;

                    }

                    if (
                        (
                            draggedArticle.dataset.originalNodeId
                            ||
                            draggedArticle.dataset.nodeId
                        )
                        ===
                        node.dataset.id
                        &&
                        event.target.closest(
                            ".node-article"
                        )
                    ) {

                        return;

                    }

                    event.preventDefault();
                    event.stopPropagation();

                    event.dataTransfer.dropEffect =
                        "move";

                    markNodeArticleDropTarget(
                        node
                    );

                },
                true
            );

            dropTarget.addEventListener(
                "dragleave",
                event => {

                    if (
                        dropTarget.contains(
                            event.relatedTarget
                        )
                    ) {

                        return;

                    }

                    node.classList.remove(
                        "article-drop-over"
                    );

                }
            );

            dropTarget.addEventListener(
                "drop",
                async event => {

                    const draggedArticle =
                        document.querySelector(
                            ".node-article.dragging"
                        );

                    if (!draggedArticle) {

                        return;

                    }

                    if (
                        event.target.closest(
                            ".project-node-wrapper"
                        )
                        !==
                        dropTarget
                    ) {

                        return;

                    }

                    const articleChildren =
                        getDirectNodeArticleChildren(
                            dropTarget
                        );

                    if (
                        !articleSwapMode
                        &&
                        isDirectNodeArticleChildrenTarget(
                            event,
                            articleChildren
                        )
                    ) {

                        event.preventDefault();
                        event.stopPropagation();

                        const placement =
                            getNodeArticleDropPlacement(
                                articleChildren,
                                event,
                                draggedArticle
                            );

                        clearArticleDropIndicators();

                        if (placement.targetArticle) {

                            await moveNodeArticleToArticleAndSave(
                                draggedArticle,
                                placement.targetArticle,
                                placement.insertAfter,
                                projectId
                            );

                        } else {

                            await moveNodeArticleToNodeAndSave(
                                draggedArticle,
                                node.dataset.id,
                                projectId
                            );

                        }

                        return;

                    }

                    if (
                        articleSwapMode
                        ||
                        event.target.closest(
                            ".node-article"
                        )
                    ) {

                        return;

                    }

                    if (
                        (
                            draggedArticle.dataset.originalNodeId
                            ||
                            draggedArticle.dataset.nodeId
                        )
                        ===
                        node.dataset.id
                        &&
                        event.target.closest(
                            ".node-article"
                        )
                    ) {

                        return;

                    }

                    event.preventDefault();
                    event.stopPropagation();

                    node.classList.remove(
                        "article-drop-over"
                    );

                    await moveNodeArticleToNodeAndSave(
                        draggedArticle,
                        node.dataset.id,
                        projectId
                    );

                    syncArticleListHeight();

                },
                true
            );

        });

}

function moveNodeArticleElementToNode(
    article,
    nodeId
) {

    const targetNode =
        document.querySelector(
            `.project-node[data-id="${nodeId}"]`
        );

    if (!targetNode) {

        return;

    }

    const children =
        targetNode
            .closest(
                ".project-node-wrapper"
            )
            ?.querySelector(
                ":scope > .project-node-children"
            );

    if (!children) {

        return;

    }

    article.dataset.nodeId =
        nodeId;

    const childNodeWrapper =
        children.querySelector(
            ":scope > .project-node-wrapper"
        );

    insertElementBeforeIfChanged(
        children,
        article,
        childNodeWrapper
    );

}

function moveNodeArticleElementToArticle(
    article,
    targetArticle,
    insertAfter
) {
    const targetNodeId =
        targetArticle.dataset.nodeId;
    const targetParent =
        targetArticle.parentElement;

    if (!targetParent) {
        return;
    }

    article.dataset.nodeId =
        targetNodeId;

    insertElementBeforeIfChanged(
        targetParent,
        article,
        insertAfter
            ? targetArticle.nextSibling
            : targetArticle
    );
}

function moveNodeArticleBeforeNode(
    article,
    parentNode,
    targetWrapper,
    targetNode,
    event
) {

    const targetRect =
        targetNode.getBoundingClientRect();
    const insertAfter =
        event.clientY
        >
        targetRect.top
        +
        targetRect.height / 2;

    article.dataset.nodeId =
        parentNode.dataset.id;

    targetWrapper.parentElement.insertBefore(
        article,
        insertAfter
            ? targetWrapper.nextSibling
            : targetWrapper
    );

}

async function moveNodeArticleToNodeAndSave(
    article,
    targetNodeId,
    projectId
) {

    await waitForPendingNodeArticleQuantities();

    const originalNodeId =
        article.dataset.originalNodeId
        ||
        article.dataset.nodeId;

    moveNodeArticleElementToNode(
        article,
        targetNodeId
    );

    if (
        originalNodeId
        ===
        targetNodeId
    ) {

        return;

    }

    article.dataset.dropHandled =
        "true";

    await updateNodeArticlePosition(
        article.dataset.id,
        {
            projectNodeId:
                targetNodeId,
            sortOrder:
                getNodeArticleIndex(
                    article
                )
        }
    );

    await Promise.all([
        saveNodeArticleOrder(
            originalNodeId
        ),
        saveNodeArticleOrder(
            targetNodeId
        )
    ]);

    updateProjectNodeTotals();

    await refreshProjectTree(
        projectId
    );

}

async function moveNodeArticleToMixedPositionAndSave(
    article,
    targetNode,
    projectId
) {

    article.dataset.dropHandled =
        "true";

    await waitForPendingNodeArticleQuantities();

    const originalNodeId =
        article.dataset.originalNodeId
        ||
        article.dataset.nodeId;
    const targetNodeId =
        targetNode.dataset.id;

    article.dataset.nodeId =
        targetNodeId;

    await updateNodeArticlePosition(
        article.dataset.id,
        {
            projectNodeId:
                targetNodeId,
            sortOrder:
                getNodeArticleIndex(
                    article
                )
        }
    );

    await Promise.all([
        saveNodeArticleOrder(
            originalNodeId
        ),
        ...(String(originalNodeId) === String(targetNodeId)
            ? []
            : [saveNodeArticleOrder(targetNodeId)])
    ]);

    updateProjectNodeTotals();
    syncArticleListHeight();

    if (
        String(originalNodeId)
        !==
        String(targetNodeId)
    ) {

        await refreshProjectTree(
            projectId
        );

    }

}

async function moveNodeArticleToArticleAndSave(
    article,
    targetArticle,
    insertAfter,
    projectId
) {
    article.dataset.dropHandled =
        "true";

    await waitForPendingNodeArticleQuantities();

    const originalNodeId =
        article.dataset.originalNodeId
        ||
        article.dataset.nodeId;
    const targetNodeId =
        targetArticle.dataset.nodeId;

    moveNodeArticleElementToArticle(
        article,
        targetArticle,
        insertAfter
    );

    await updateNodeArticlePosition(
        article.dataset.id,
        {
            projectNodeId:
                targetNodeId,
            sortOrder:
                getNodeArticleIndex(
                    article
                )
        }
    );

    await Promise.all([
        saveNodeArticleOrder(
            originalNodeId
        ),
        ...(String(originalNodeId) === String(targetNodeId)
            ? []
            : [saveNodeArticleOrder(targetNodeId)])
    ]);

    updateProjectNodeTotals();
    syncArticleListHeight();

    if (
        String(originalNodeId)
        !==
        String(targetNodeId)
    ) {
        await refreshProjectTree(
            projectId
        );
    }
}

async function replaceNodeArticleByDrag(
    targetArticle,
    draggedArticle,
    draggedArticleNumber,
    projectId
) {
    if (
        draggedArticle
        &&
        draggedArticle === targetArticle
    ) {
        return;
    }

    const targetPosition =
        currentNodeArticles.find(item =>
            String(item.id)
            ===
            String(targetArticle.dataset.id)
        );
    const sourcePosition = draggedArticle
        ? currentNodeArticles.find(item =>
            String(item.id)
            ===
            String(draggedArticle.dataset.id)
        )
        : null;
    const replacementArticleNumber =
        sourcePosition?.articleNumber
        ||
        draggedArticleNumber;

    if (
        !targetPosition
        ||
        !replacementArticleNumber
        ||
        String(targetPosition.articleNumber)
        ===
        String(replacementArticleNumber)
    ) {
        return;
    }

    if (draggedArticle) {
        draggedArticle.dataset.dropHandled =
            "true";
    }

    try {
        const updatedTarget =
            await updateNodeArticlePosition(
                targetPosition.id,
                {
                    articleNumber:
                        replacementArticleNumber
                }
            );

        if (sourcePosition) {
            const response =
                await fetch(
                    `/api/projectNodeArticles/${sourcePosition.id}`,
                    {
                        method: "DELETE"
                    }
                );

            if (!response.ok) {
                throw new Error(
                    "Die ursprüngliche Artikelposition konnte nicht entfernt werden."
                );
            }

            removeCurrentNodeArticle(
                sourcePosition.id
            );
            draggedArticle.remove();
        }

        updateNodeArticleElement(
            targetArticle,
            updatedTarget,
            projectId
        );

        updateProjectNodeTotals();
        syncArticleListHeight();

    } catch (error) {
        await refreshProjectTree(
            projectId
        );
        await showAlert(
            error.message,
            {
                title: i18n.t(
                    "project.replaceArticleNumber"
                )
            }
        );
    }
}

async function replaceNodeArticleWithArticleNumber(
    targetArticle,
    replacementArticleNumber,
    projectId
) {
    const targetPosition =
        currentNodeArticles.find(item =>
            String(item.id)
            ===
            String(targetArticle.dataset.id)
        );

    if (
        !targetPosition
        ||
        !replacementArticleNumber
        ||
        String(targetPosition.articleNumber)
        ===
        String(replacementArticleNumber)
    ) {
        return;
    }

    try {
        const updatedTarget =
            await updateNodeArticlePosition(
                targetPosition.id,
                {
                    articleNumber:
                        replacementArticleNumber
                }
            );

        updateNodeArticleElement(
            targetArticle,
            updatedTarget,
            projectId
        );

    } catch (error) {
        await refreshProjectTree(
            projectId
        );
        await showAlert(
            error.message,
            {
                title: i18n.t(
                    "project.replaceArticleNumber"
                )
            }
        );
    }
}

async function replaceDraggedNodeArticleWithCatalogArticle(
    draggedArticle,
    replacementArticleNumber,
    projectId
) {
    const sourcePosition =
        currentNodeArticles.find(item =>
            String(item.id)
            ===
            String(draggedArticle.dataset.id)
        );

    if (
        !sourcePosition
        ||
        !replacementArticleNumber
        ||
        String(sourcePosition.articleNumber)
        ===
        String(replacementArticleNumber)
    ) {
        return;
    }

    try {
        const updatedPosition =
            await updateNodeArticlePosition(
                sourcePosition.id,
                {
                    articleNumber:
                        replacementArticleNumber
                }
            );

        updateNodeArticleElement(
            draggedArticle,
            updatedPosition,
            projectId
        );

    } catch (error) {
        await refreshProjectTree(
            projectId
        );
        await showAlert(
            error.message,
            {
                title: i18n.t(
                    "project.replaceArticleNumber"
                )
            }
        );
    }
}

async function removeNodeArticleFromProject(
    article,
    projectId
) {
    try {
        await waitForPendingNodeArticleQuantities();

        const response =
            await fetch(
                `/api/projectNodeArticles/${article.dataset.id}`,
                {
                    method: "DELETE"
                }
            );

        if (!response.ok) {
            throw new Error(
                "Die Artikelposition konnte nicht gelöscht werden."
            );
        }

        removeCurrentNodeArticle(
            article.dataset.id
        );
        article.remove();
        updateProjectNodeTotals();
        syncArticleListHeight();

    } catch (error) {
        await refreshProjectTree(
            projectId
        );
        await showAlert(
            error.message,
            {
                title: i18n.t(
                    "project.delete"
                )
            }
        );
    }
}

function getNodeArticleIndex(
    article
) {

    return Array
        .from(
            document.querySelectorAll(
                `.node-article[data-node-id="${article.dataset.nodeId}"]`
            )
        )
        .indexOf(
            article
        );

}

function saveNodeArticleOrder(
    nodeId
) {

    const nodeElement =
        document.querySelector(
            `.project-node[data-id="${nodeId}"]`
        );
    const nodeWrapper =
        nodeElement?.closest(
            ".project-node-wrapper"
        );

    if (!nodeWrapper) {

        return Promise.resolve();

    }

    const items =
        getProjectNodeMixedChildren(
            nodeWrapper
        );

    items.forEach((item, index) => {

        if (item.type === "article") {

            const nodeArticle =
                currentNodeArticles.find(article =>
                    String(article.id)
                    ===
                    String(item.id)
                );

            if (nodeArticle) {

                nodeArticle.projectNodeId =
                    nodeId;
                nodeArticle.sortOrder =
                    index;

            }

            return;

        }

        const childNode =
            currentNodes.find(node =>
                String(node.id)
                ===
                String(item.id)
            );

        if (childNode) {

            childNode.parentId =
                nodeId;
            childNode.sortOrder =
                index;

        }

    });

    const request =
        fetch(

            `/api/projectNodes/${nodeId}/move`,

            {

                method: "PATCH",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({
                    parentId: nodeId,
                    items
                })

            }

        )
            .then(response => {

                if (!response.ok) {

                    throw new Error(
                        "Strukturreihenfolge konnte nicht gespeichert werden."
                    );

                }

                return response.json();

            })
            .catch(error => {

                console.error(
                    error
                );

            });

    pendingNodeArticleOrderRequests.add(
        request
    );

    request.finally(() => {

        pendingNodeArticleOrderRequests.delete(
            request
        );

    });

    return request;

}

function getNodeArticleOrderSignature(
    nodeId
) {

    return Array
        .from(
            document.querySelectorAll(
                `.node-article[data-node-id="${nodeId}"]`
            )
        )
        .map(article =>
            article.dataset.id
        )
        .join(",");

}

async function waitForPendingNodeArticleOrders() {

    if (
        pendingNodeArticleOrderRequests.size === 0
    ) {

        return;

    }

    await Promise.all(
        pendingNodeArticleOrderRequests
    );

}

async function waitForPendingNodeArticleQuantities() {

    const activeQuantityInput =
        document.activeElement?.matches?.(
            ".node-article-quantity-input"
        )
            ? document.activeElement
            : null;

    activeQuantityInput?.blur();

    if (
        pendingNodeArticleQuantityRequests.size === 0
    ) {

        return;

    }

    await Promise.all(
        pendingNodeArticleQuantityRequests
    );

}

async function updateNodeArticlePosition(
    positionId,
    data
) {

    const response =
        await fetch(

            `/api/projectNodeArticles/${positionId}`,

            {

                method: "PATCH",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify(
                    data
                )

            }

        );

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {

        throw new Error(
            result.error
            ||
            "Artikelposition konnte nicht gespeichert werden."
        );

    }

    const updatedNodeArticle = result;

    upsertCurrentNodeArticle(
        updatedNodeArticle
    );

    return updatedNodeArticle;

}

async function updateProjectNode(
    nodeId,
    data
) {

    const response =
        await fetch(

            `/api/projectNodes/${nodeId}`,

            {

                method: "PATCH",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify(
                    data
                )

            }

        );

    return await response.json();

}

async function duplicateNodeArticle(
    articleElement,
    projectId
) {

    await waitForPendingNodeArticleQuantities();

    const sourceNodeArticle =
        currentNodeArticles.find(
            nodeArticle =>
                String(nodeArticle.id)
                ===
                String(articleElement.dataset.id)
        );

    if (!sourceNodeArticle) {

        return;

    }

    const response =
        await fetch(

            "/api/projectNodeArticles",

            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    projectNodeId:
                        sourceNodeArticle.projectNodeId,

                    articleNumber:
                        sourceNodeArticle.articleNumber,

                    quantity:
                        sourceNodeArticle.quantity ?? 1,

                    positionName:
                        sourceNodeArticle.positionName ?? null,
                    specialDiscount:
                        sourceNodeArticle.specialDiscount ?? null,
                    specialPrice:
                        sourceNodeArticle.specialPrice ?? null

                })

            }

        );

    const duplicatedNodeArticle =
        await response.json();

    upsertCurrentNodeArticle(
        duplicatedNodeArticle
    );

    const sourceLabels = getProjectArticleLabels(sourceNodeArticle.id);
    const sourceArticleSettings = getProjectArticleLabelSettings(sourceNodeArticle.id);
    const sourceHiddenArticleLabelIds = currentProjectArticleLabelHidden
        .filter(item => String(item.projectNodeArticleId) === String(sourceNodeArticle.id))
        .map(item => item.sourceProjectNodeLabelId);
    if (
        sourceLabels.length > 0
        || !sourceArticleSettings.inheritFromParent
        || sourceHiddenArticleLabelIds.length > 0
    ) {
        const labelResponse = await fetch(
            `/api/projectArticleLabels/article/${duplicatedNodeArticle.id}`,
            {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    labels: sourceLabels.map(label => ({
                        text: label.text,
                        color: label.color,
                        side: label.side,
                        sortOrder: label.sortOrder
                    })),
                    inheritFromParent: sourceArticleSettings.inheritFromParent,
                    hiddenLabelIds: sourceHiddenArticleLabelIds
                })
            }
        );
        const labelResult = await labelResponse.json();
        if (labelResponse.ok) {
            currentProjectArticleLabels = currentProjectArticleLabels.concat(labelResult.labels ?? []);
            currentProjectArticleLabelSettings = currentProjectArticleLabelSettings.concat(labelResult.settings ?? []);
            currentProjectArticleLabelHidden = currentProjectArticleLabelHidden.concat(
                (labelResult.hiddenLabelIds ?? []).map(sourceProjectNodeLabelId => ({
                    projectNodeArticleId: duplicatedNodeArticle.id,
                    sourceProjectNodeLabelId
                }))
            );
        }
    }

    const fullArticle =
        getCurrentArticleByNumber(
            duplicatedNodeArticle.articleNumber
        );

    articleElement.insertAdjacentHTML(

        "beforebegin",

        renderNodeArticle(
            duplicatedNodeArticle.projectNodeId,
            duplicatedNodeArticle.articleNumber,
            fullArticle,
            duplicatedNodeArticle,
            [
                ...getProjectArticleInheritedLabels(duplicatedNodeArticle),
                ...getProjectArticleLabels(duplicatedNodeArticle.id)
            ]
        )

    );

    registerNodeArticleMenus(
        projectId
    );

    registerNodeArticleQuantityInputs(
        projectId
    );

    registerNodeArticleDragAndDrop(
        projectId
    );

    updateProjectNodeTotals();

    syncArticleListHeight();

}

function updateNodeArticleElement(
    articleElement,
    nodeArticle,
    projectId
) {

    upsertCurrentNodeArticle(
        nodeArticle
    );

    const fullArticle =
        getCurrentArticleByNumber(
            nodeArticle.articleNumber
        );

    articleElement.outerHTML =
        renderNodeArticle(
            nodeArticle.projectNodeId,
            nodeArticle.articleNumber,
            fullArticle,
            nodeArticle,
            getEffectiveProjectArticleLabels(
                currentNodeArticles,
                currentNodes
            ).filter(label =>
                String(label.projectNodeArticleId) === String(nodeArticle.id)
            )
        );

    const updatedArticleElement =
        document.querySelector(
            `.node-article[data-id="${nodeArticle.id}"]`
        );

    if (updatedArticleElement) {

        registerNodeArticleMenus(
            projectId
        );

        registerNodeArticleQuantityInputs(
            projectId
        );

        registerNodeArticleDragAndDrop(
            projectId
        );

    }

    updateProjectNodeTotals();

    syncArticleListHeight();

}

document.addEventListener(
    "click",
    () => {

        closeProjectMenus();

    }
);

export {
    renderView
};
