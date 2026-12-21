import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ExcelJS from "exceljs";
import multer from "multer";
import XLSX from "xlsx";
import {
    AlignmentType,
    BorderStyle,
    Document,
    HeadingLevel,
    Packer,
    Paragraph,
    Table,
    TableCell,
    TableLayoutType,
    TableRow,
    TabStopType,
    TextRun,
    WidthType
} from "docx";

import * as database
from "../database/index.js";
import * as salesforce from "../services/salesforce.js";
import {
    buildProjectFilePayload,
    projectFileFormat,
    projectFileSchemaVersion
} from "../utils/projectFile.js";
import { buildSalesforceOpportunityImportPayload } from "../utils/salesforceProjectImport.js";
import { customerDiscountGroupKeys } from "../utils/discountGroups.js";
import { logCustomerDiscountChange } from "../utils/customerDiscountHistory.js";
import {
    PROJECT_FILE_MAX_SIZE,
    createProjectFileStorageName,
    getProjectFilePath,
    getProjectFilesDirectory,
    removeProjectFile
} from "../utils/projectFiles.js";
import { buildContentDisposition } from "../utils/downloadFilename.js";
import { getCommissioningType } from "../public/js/utils/commissioningTypes.js";

const router =
    express.Router();

const __dirname =
    path.dirname(
        fileURLToPath(import.meta.url)
    );

const publicIconsDirectory =
    path.join(
        __dirname,
        "..",
        "public",
        "icons"
    );

const upload =
    multer({
        dest: "uploads/"
    });

const projectFileUpload =
    multer({
        storage: multer.diskStorage({
            destination: (_req, _file, callback) =>
                callback(null, getProjectFilesDirectory()),
            filename: (_req, _file, callback) =>
                callback(null, createProjectFileStorageName())
        }),
        limits: {
            fileSize: PROJECT_FILE_MAX_SIZE
        }
    });

const exportVersion =
    1;

const customerDiscountSelect =
    customerDiscountGroupKeys
        .map(key => `customers.${key}`)
        .join(", ");

function getProjectExportData(projectId) {
    const project = database.projects.prepare(`
        SELECT projects.*, customers.customerNumber, customers.name AS customerName,
            customers.salesforceId AS customerSalesforceId,
            customers.city AS customerCity, customers.additionalInfo AS customerAdditionalInfo,
            ${customerDiscountSelect}
        FROM projects LEFT JOIN customers ON customers.id = projects.customerId
        WHERE projects.id = ?
    `).get(projectId);
    if (!project) return null;
    const nodes = database.projectNodes.prepare(`
        SELECT * FROM projectNodes WHERE projectId = ?
        ORDER BY COALESCE(sortOrder, id), id
    `).all(projectId);
    const nodeIds = nodes.map(node => node.id);
    const positions = nodeIds.length === 0 ? [] : database.projectNodeArticles.prepare(`
        SELECT projectNodeArticles.*, articles.ean, articles.manufacturerType,
            articles.manufacturerName, articles.quantityUnit, articles.listPrice,
            articles.listPriceCurrency, articles.discountGroup, articles.description
        FROM projectNodeArticles
        LEFT JOIN articles ON articles.articleNumber = projectNodeArticles.articleNumber
        WHERE projectNodeArticles.projectNodeId IN (${nodeIds.map(() => "?").join(",")})
        ORDER BY projectNodeArticles.projectNodeId,
            COALESCE(projectNodeArticles.sortOrder, projectNodeArticles.id), projectNodeArticles.id
    `).all(...nodeIds);
    const nodeLabels = nodeIds.length === 0 ? [] : database.projectNodeLabels.prepare(`
        SELECT * FROM projectNodeLabels
        WHERE projectNodeId IN (${nodeIds.map(() => "?").join(",")})
        ORDER BY projectNodeId, side, sortOrder, id
    `).all(...nodeIds);
    const nodeLabelSettings = nodeIds.length === 0 ? [] : database.projectNodeLabelSettings.prepare(`
        SELECT * FROM projectNodeLabelSettings
        WHERE projectNodeId IN (${nodeIds.map(() => "?").join(",")})
    `).all(...nodeIds);
    const nodeLabelHidden = nodeIds.length === 0 ? [] : database.projectNodeLabelHidden.prepare(`
        SELECT * FROM projectNodeLabelHidden
        WHERE projectNodeId IN (${nodeIds.map(() => "?").join(",")})
    `).all(...nodeIds);
    const positionIds = positions.map(position => position.id);
    const articleLabels = positionIds.length === 0 ? [] : database.projectArticleLabels.prepare(`
        SELECT * FROM projectArticleLabels
        WHERE projectNodeArticleId IN (${positionIds.map(() => "?").join(",")})
        ORDER BY projectNodeArticleId, side, sortOrder, id
    `).all(...positionIds);
    const articleLabelSettings = positionIds.length === 0 ? [] : database.projectArticleLabelSettings.prepare(`
        SELECT * FROM projectArticleLabelSettings
        WHERE projectNodeArticleId IN (${positionIds.map(() => "?").join(",")})
    `).all(...positionIds);
    const articleLabelHidden = positionIds.length === 0 ? [] : database.projectArticleLabelHidden.prepare(`
        SELECT * FROM projectArticleLabelHidden
        WHERE projectNodeArticleId IN (${positionIds.map(() => "?").join(",")})
    `).all(...positionIds);
    return buildProjectExportData(
        project,
        nodes,
        positions,
        nodeLabels,
        articleLabels,
        nodeLabelSettings,
        nodeLabelHidden,
        articleLabelSettings,
        articleLabelHidden
    );
}

const projectNodeTypeLabels = {
    building: "Gebäude",
    generalPosition: "Allgemeine Positionsebene",
    panel: "Verteilung",
    field: "Feld",
    meter: "Messstelle"
};

const commercialDiscountGroupOrder = [
    "PG1",
    "PG5",
    "PG8",
    "PG3",
    "PG7",
    "PG6",
    "PG4",
    "PG14"
];

const excelIconColumnWidth =
    10;

const excelIconAnchorCorrection = {
    column: 0,
    row: 0.03
};

const exportArticleIconRules = [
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

router.get(
    "/:id/export.xlsx",
    async (req, res) => {

        const project =
            database.projects.prepare(`

                SELECT
                    projects.*,
                    customers.customerNumber,
                    customers.name AS customerName,
                    customers.city AS customerCity,
                    customers.additionalInfo AS customerAdditionalInfo,
                    ${customerDiscountSelect}

                FROM projects

                LEFT JOIN customers
                ON customers.id = projects.customerId

                WHERE projects.id = ?

            `).get(
                req.params.id
            );

        if (!project) {

            res.status(404).json({
                error: "Projekt nicht gefunden"
            });

            return;

        }

        const nodes =
            database.projectNodes.prepare(`

                SELECT *

                FROM projectNodes

                WHERE projectId = ?

                ORDER BY
                    COALESCE(sortOrder, id) ASC,
                    id ASC

            `).all(
                req.params.id
            );

        const nodeIds =
            nodes.map(node =>
                node.id
            );

        const nodeArticles =
            nodeIds.length === 0
                ? []
                : database.projectNodeArticles.prepare(`

                    SELECT
                        projectNodeArticles.*,
                        articles.ean,
                        articles.manufacturerType,
                        articles.manufacturerName,
                        articles.quantityUnit,
                        articles.listPrice,
                        articles.listPriceCurrency,
                        articles.discountGroup,
                        articles.description

                    FROM projectNodeArticles

                    LEFT JOIN articles
                    ON articles.articleNumber = projectNodeArticles.articleNumber

                    WHERE projectNodeArticles.projectNodeId IN (
                        ${nodeIds.map(() => "?").join(",")}
                    )

                    ORDER BY
                        projectNodeArticles.projectNodeId ASC,
                        COALESCE(projectNodeArticles.sortOrder, projectNodeArticles.id) ASC,
                        projectNodeArticles.id ASC

                `).all(
                    ...nodeIds
                );

        const exportData =
            buildProjectExportData(
                project,
                nodes,
                nodeArticles
            );

        const buffer =
            await buildProjectWorkbookBuffer(
                exportData
            );

        const filename =
            `${sanitizeFilename(project.name || "Projekt")}.xlsx`;

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            buildContentDisposition(filename)
        );

        res.send(
            buffer
        );

    }
);

router.get("/:id/export.projectbuilder.json", (req, res) => {
    const exportData = getProjectExportData(req.params.id);
    if (!exportData) return res.status(404).json({ error: "Projekt nicht gefunden" });
    const filename = `${sanitizeFilename(exportData.project.name || "Projekt")}.projectbuilder.json`;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", buildContentDisposition(filename));
    res.send(JSON.stringify(buildProjectFilePayload(exportData), null, 2));
});

router.get(
    "/:id/tender",
    async (req, res) => {
        const project = database.projects.prepare(`
            SELECT projects.*, customers.customerNumber,
                customers.name AS customerName, customers.city AS customerCity,
                customers.additionalInfo AS customerAdditionalInfo,
                ${customerDiscountSelect}
            FROM projects
            LEFT JOIN customers ON customers.id = projects.customerId
            WHERE projects.id = ?
        `).get(req.params.id);

        if (!project) {
            res.status(404).json({ error: "Projekt nicht gefunden" });
            return;
        }

        const nodes = database.projectNodes.prepare(`
            SELECT * FROM projectNodes WHERE projectId = ?
            ORDER BY COALESCE(sortOrder, id) ASC, id ASC
        `).all(req.params.id);
        const nodeIds = nodes.map(node => node.id);
        const nodeArticles = nodeIds.length === 0 ? [] :
            database.projectNodeArticles.prepare(`
                SELECT projectNodeArticles.*, articles.ean,
                    articles.manufacturerType, articles.manufacturerName,
                    articles.quantityUnit, articles.listPrice,
                    articles.listPriceCurrency, articles.discountGroup,
                    articles.description
                FROM projectNodeArticles
                LEFT JOIN articles
                    ON articles.articleNumber = projectNodeArticles.articleNumber
                WHERE projectNodeArticles.projectNodeId IN (
                    ${nodeIds.map(() => "?").join(",")}
                )
                ORDER BY projectNodeArticles.projectNodeId ASC,
                    COALESCE(projectNodeArticles.sortOrder, projectNodeArticles.id) ASC,
                    projectNodeArticles.id ASC
            `).all(...nodeIds);

        const exportData = buildProjectExportData(project, nodes, nodeArticles);
        const format = req.query.format === "gaeb" ? "gaeb" : "word";
        let priceMode = ["none", "list", "discounted"].includes(req.query.prices)
            ? req.query.prices
            : "none";
        const gaebType = ["81", "82", "83", "84"].includes(req.query.gaebType)
            ? req.query.gaebType
            : (priceMode === "none" ? "83" : "84");
        const gaebTypeHasPrices = gaebType === "82" || gaebType === "84";
        if (format === "gaeb" && !gaebTypeHasPrices) priceMode = "none";
        if (format === "gaeb" && gaebTypeHasPrices && priceMode === "none") priceMode = "list";
        const baseName = sanitizeFilename(project.name || "Projekt");

        if (format === "gaeb") {
            const extension = `x${gaebType}`;
            res.setHeader("Content-Type", "application/xml; charset=utf-8");
            res.setHeader(
                "Content-Disposition",
                buildContentDisposition(`${baseName}-Ausschreibung.${extension}`)
            );
            res.send(buildGaebTenderXml(exportData, priceMode, gaebType));
            return;
        }

        try {
            const buffer = await buildWordTenderBuffer(exportData, priceMode);
            res.setHeader(
                "Content-Type",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            );
            res.setHeader(
                "Content-Disposition",
                buildContentDisposition(`${baseName}-Ausschreibung.docx`)
            );
            res.send(buffer);
        } catch (error) {
            console.error("Word-Ausschreibung konnte nicht erstellt werden:", error);
            res.status(500).json({
                error: `Word-Datei konnte nicht erstellt werden: ${error.message}`
            });
        }
    }
);

router.get(
    "/",
    (req, res) => {

        const search =
            req.query.search ?? "";
        const customerId =
            req.query.customerId
                ? String(req.query.customerId)
                : null;

        const projects =
            database.projects.prepare(`

            SELECT

                projects.id,

                projects.customerId,

                projects.name,

                projects.customerProcessNumber,

                projects.description,

                projects.salesforceOpportunityId,

                customers.name AS customerName

            FROM projects

            LEFT JOIN customers
            ON customers.id = projects.customerId

            WHERE (
                projects.name LIKE @search
                OR projects.customerProcessNumber LIKE @search
                OR projects.description LIKE @search
                OR customers.name LIKE @search
            )
            AND (
                @customerId IS NULL
                OR CAST(projects.customerId AS TEXT) = @customerId
            )

            ORDER BY projects.name

            `).all({

                search:
                    `%${search}%`,
                customerId

            });

        res.json(
            projects
        );

    }
);

router.post(
    "/import/preview",
    upload.single("file"),
    (req, res) => {

        try {

            const payload =
                readProjectImportPayload(
                    req.file
                );

            const validation =
                validateProjectImportPayload(
                    payload
                );

            res.json({
                ok: true,
                projectName:
                    payload.project?.name ?? "",
                customerId:
                    payload.project?.customerId ?? null,
                nodeCount:
                    payload.nodes.length,
                positionCount:
                    payload.positions.length,
                missingArticleNumbers:
                    validation.missingArticleNumbers
            });

        } catch (error) {

            res.status(400).json({
                ok: false,
                error:
                    error.message
            });

        } finally {

            removeUploadedFile(
                req.file
            );

        }

    }
);

router.post(
    "/import",
    upload.single("file"),
    (req, res) => {

        try {

            const payload =
                readProjectImportPayload(
                    req.file
                );

            const validation =
                validateProjectImportPayload(
                    payload
                );

            if (validation.missingArticleNumbers.length > 0) {

                res.status(400).json({
                    ok: false,
                    error: "Artikel fehlen in der Artikeldatenbank.",
                    missingArticleNumbers:
                        validation.missingArticleNumbers
                });

                return;

            }

            const importedProject =
                importProjectPayload(
                    payload
                );

            res.json({
                ok: true,
                project:
                    importedProject
            });

        } catch (error) {

            res.status(400).json({
                ok: false,
                error:
                    error.message
            });

        } finally {

            removeUploadedFile(
                req.file
            );

        }

    }
);

function getProjectFile(projectId, fileId) {
    return database.projects.prepare(`
        SELECT * FROM projectFiles
        WHERE projectId = ? AND id = ?
    `).get(projectId, fileId);
}

function normalizeProjectFileName(value) {
    const name = path.basename(String(value ?? "").replaceAll("\\", "/")).trim();
    return name.slice(0, 255) || "Datei";
}

function normalizeCustomerProcessNumber(value) {
    return String(value ?? "").trim().slice(0, 120);
}

function normalizeSalesforceRecordId(value) {
    const id = String(value ?? "").trim();
    return /^[A-Za-z0-9]{15,18}$/.test(id) ? id : null;
}

function getProjectFileResponse(file) {
    return {
        id: file.id,
        projectId: file.projectId,
        name: file.name,
        mimeType: file.mimeType,
        size: file.size,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt
    };
}

function sendProjectFileUploadError(res, error) {
    if (error?.code === "LIMIT_FILE_SIZE") {
        res.status(413).json({
            ok: false,
            error: `Die Datei ist zu groß. Maximal ${Math.round(PROJECT_FILE_MAX_SIZE / 1024 / 1024)} MB sind erlaubt.`
        });
        return;
    }

    res.status(400).json({
        ok: false,
        error: error?.message || "Die Datei konnte nicht hochgeladen werden."
    });
}

router.get("/:id/files", (req, res) => {
    const project = database.projects.prepare(
        "SELECT id FROM projects WHERE id = ?"
    ).get(req.params.id);

    if (!project) {
        res.status(404).json({ ok: false, error: "Projekt nicht gefunden" });
        return;
    }

    const files = database.projects.prepare(`
        SELECT id, projectId, name, mimeType, size, createdAt, updatedAt
        FROM projectFiles
        WHERE projectId = ?
        ORDER BY createdAt DESC, id DESC
    `).all(req.params.id);

    res.json({
        files,
        maxFileSize: PROJECT_FILE_MAX_SIZE
    });
});

router.post("/:id/files", (req, res) => {
    projectFileUpload.single("file")(req, res, error => {
        if (error) {
            if (req.file?.filename) removeProjectFile(req.file.filename);
            sendProjectFileUploadError(res, error);
            return;
        }

        const project = database.projects.prepare(
            "SELECT id FROM projects WHERE id = ?"
        ).get(req.params.id);

        if (!project) {
            if (req.file?.filename) removeProjectFile(req.file.filename);
            res.status(404).json({ ok: false, error: "Projekt nicht gefunden" });
            return;
        }

        if (!req.file) {
            res.status(400).json({ ok: false, error: "Keine Datei ausgewählt." });
            return;
        }

        const now = new Date().toISOString();
        const file = {
            projectId: Number(req.params.id),
            name: normalizeProjectFileName(req.file.originalname),
            storedName: req.file.filename,
            mimeType: req.file.mimetype || "application/octet-stream",
            size: req.file.size,
            createdAt: now,
            updatedAt: now
        };

        try {
            const result = database.projects.prepare(`
                INSERT INTO projectFiles (
                    projectId, name, storedName, mimeType, size, createdAt, updatedAt
                ) VALUES (
                    @projectId, @name, @storedName, @mimeType, @size, @createdAt, @updatedAt
                )
            `).run(file);

            res.status(201).json({
                ok: true,
                file: getProjectFileResponse({ ...file, id: result.lastInsertRowid })
            });
        } catch {
            removeProjectFile(req.file.filename);
            res.status(500).json({
                ok: false,
                error: "Die Datei konnte nicht gespeichert werden."
            });
        }
    });
});

router.patch("/:id/files/:fileId", (req, res) => {
    const file = getProjectFile(req.params.id, req.params.fileId);
    if (!file) {
        res.status(404).json({ ok: false, error: "Datei nicht gefunden" });
        return;
    }

    const name = normalizeProjectFileName(req.body?.name);
    const updatedAt = new Date().toISOString();
    database.projects.prepare(`
        UPDATE projectFiles SET name = ?, updatedAt = ?
        WHERE id = ? AND projectId = ?
    `).run(name, updatedAt, req.params.fileId, req.params.id);

    res.json({
        ok: true,
        file: getProjectFileResponse({ ...file, name, updatedAt })
    });
});

router.get("/:id/files/:fileId/content", (req, res) => {
    const file = getProjectFile(req.params.id, req.params.fileId);
    if (!file) {
        res.status(404).json({ ok: false, error: "Datei nicht gefunden" });
        return;
    }

    let filePath;
    try {
        filePath = getProjectFilePath(file.storedName);
    } catch {
        res.status(404).json({ ok: false, error: "Datei nicht gefunden" });
        return;
    }

    if (!fs.existsSync(filePath)) {
        res.status(404).json({ ok: false, error: "Datei nicht gefunden" });
        return;
    }

    const safeName = String(file.name || "Datei");
    const mimeType = String(file.mimeType || "application/octet-stream").toLowerCase();
    const safeInlineType =
        (mimeType.startsWith("image/") && mimeType !== "image/svg+xml")
        || mimeType === "application/pdf"
        || mimeType.startsWith("video/")
        || mimeType.startsWith("audio/")
        || mimeType === "text/plain"
        || mimeType === "text/csv";
    const disposition = req.query.download === "1" || !safeInlineType
        ? "attachment"
        : "inline";

    res.setHeader("Content-Type", mimeType);
    res.setHeader(
        "Content-Disposition",
        buildContentDisposition(safeName, disposition)
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    res.sendFile(filePath);
});

router.delete("/:id/files/:fileId", (req, res) => {
    const file = getProjectFile(req.params.id, req.params.fileId);
    if (!file) {
        res.status(404).json({ ok: false, error: "Datei nicht gefunden" });
        return;
    }

    try {
        removeProjectFile(file.storedName);
    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
        return;
    }

    database.projects.prepare(
        "DELETE FROM projectFiles WHERE id = ? AND projectId = ?"
    ).run(req.params.fileId, req.params.id);

    res.json({ ok: true });
});

router.delete("/", (_req, res) => {
    const projectFiles = database.projects.prepare(
        "SELECT storedName FROM projectFiles"
    ).all();

    const clearProjects = database.projects.transaction(() => {
        const projectCount = database.projects.prepare(
            "SELECT COUNT(*) AS count FROM projects"
        ).get().count;

        database.projects.prepare("DELETE FROM projectNodeLabels").run();
        database.projects.prepare("DELETE FROM projectNodeLabelHidden").run();
        database.projects.prepare("DELETE FROM projectNodeLabelSettings").run();
        database.projects.prepare("DELETE FROM projectArticleLabels").run();
        database.projects.prepare("DELETE FROM projectArticleLabelHidden").run();
        database.projects.prepare("DELETE FROM projectArticleLabelSettings").run();
        database.projects.prepare("DELETE FROM projectNodeArticles").run();
        database.projects.prepare("DELETE FROM projectFiles").run();
        database.projects.prepare("DELETE FROM projectSalesforceLinks").run();
        database.projects.prepare("DELETE FROM projectNodes").run();
        database.projects.prepare("DELETE FROM projects").run();

        return Number(projectCount);
    });

    try {
        const deletedProjects = clearProjects();
        projectFiles.forEach(file => {
            try {
                removeProjectFile(file.storedName);
            } catch {
                // Die Datenbank ist bereits bereinigt; fehlende Blobs sind unkritisch.
            }
        });

        res.json({ success: true, deletedProjects });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message || "Projekte konnten nicht gelöscht werden."
        });
    }
});

router.get(
    "/:id",
    (req, res) => {

        const project =
            database.projects.prepare(`

                SELECT *

                FROM projects

                WHERE id = ?

            `).get(
                req.params.id
            );

        res.json(
            project
        );

    }
);

router.post(
    "/",
    (req, res) => {

        database.projects.prepare(`

            INSERT INTO projects (

                customerId,
                name,
                customerProcessNumber,
                salesforceCaseId,
                description,
                projectDiscount

            )

            VALUES (

                @customerId,
                @name,
                @customerProcessNumber,
                @salesforceCaseId,
                @description,
                @projectDiscount

            )

        `).run({

            customerId:
                req.body.customerId,

            name:
                req.body.name,

            customerProcessNumber:
                normalizeCustomerProcessNumber(req.body.customerProcessNumber),

            salesforceCaseId:
                normalizeSalesforceRecordId(req.body.salesforceCaseId),

            description:
                req.body.description,

            projectDiscount:
                req.body.projectDiscount ?? 0

        });

        res.json({

            success: true

        });

    }
);

router.get("/import/salesforce/opportunities", async (req, res) => {
    try {
        res.json({ ok: true, opportunities: await salesforce.searchProjectFileOpportunities(req.query.search) });
    } catch (error) {
        res.status(400).json({ ok: false, error: error.message });
    }
});

router.post("/import/salesforce/preview", async (req, res) => {
    try {
        const importData = await loadSalesforceProjectImportData(req.body.opportunityId);
        const { payload, opportunity } = importData;
        const validation = validateProjectImportPayload(payload);
        res.json({
            ok: true, projectName: payload.project?.name ?? "",
            customerProcessNumber: opportunity?.Case__r?.CaseNumber ?? "",
            customerNumber: payload.project?.customerNumber ?? "",
            nodeCount: payload.nodes.length, positionCount: payload.positions.length,
            missingArticleNumbers: validation.missingArticleNumbers,
            modifiedAt: importData.modifiedAt,
            importWithoutProjectFile: importData.importWithoutProjectFile
        });
    } catch (error) {
        res.status(400).json({ ok: false, error: error.message });
    }
});

router.post("/import/salesforce", async (req, res) => {
    try {
        const importData = await loadSalesforceProjectImportData(req.body.opportunityId);
        const { payload, opportunity } = importData;
        const validation = validateProjectImportPayload(payload);
        if (validation.missingArticleNumbers.length > 0) {
            return res.status(400).json({ ok: false, error: "Artikel fehlen in der Artikeldatenbank.",
                missingArticleNumbers: validation.missingArticleNumbers });
        }
        await ensureSalesforceImportCustomer(payload.project);
        const project = importProjectPayload(payload, {
            preserveSalesforceLinks: true,
            opportunityId: req.body.opportunityId,
            customerProcessNumber: opportunity?.Case__r?.CaseNumber || payload.project?.customerProcessNumber || "",
            salesforceCaseId: opportunity?.Case__c ?? payload.project?.salesforceCaseId
        });
        if (payload.project.customerSalesforceId) {
            database.projects.prepare(`
                INSERT INTO projectSalesforceLinks (projectId, customerSalesforceId, opportunityId, quoteId, syncedAt)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(projectId, customerSalesforceId) DO UPDATE SET
                    opportunityId = excluded.opportunityId, quoteId = excluded.quoteId,
                    syncedAt = excluded.syncedAt
            `).run(project.id, payload.project.customerSalesforceId, req.body.opportunityId,
                payload.project.salesforceQuoteId ?? null, new Date().toISOString());
        }
        res.json({ ok: true, project });
    } catch (error) {
        res.status(400).json({ ok: false, error: error.message });
    }
});

router.post("/:id/import/salesforce", async (req, res) => {
    try {
        const project = database.projects.prepare(`
            SELECT projects.*, customers.salesforceId AS customerSalesforceId
            FROM projects
            LEFT JOIN customers ON customers.id = projects.customerId
            WHERE projects.id = ?
        `).get(req.params.id);
        if (!project) return res.status(404).json({ ok: false, error: "Projekt nicht gefunden." });

        const link = project.customerSalesforceId
            ? database.projects.prepare(`
                SELECT opportunityId FROM projectSalesforceLinks
                WHERE projectId = ? AND customerSalesforceId = ?
            `).get(project.id, project.customerSalesforceId)
            : null;
        const opportunityId = link?.opportunityId ?? project.salesforceOpportunityId;
        if (!opportunityId) {
            return res.status(400).json({ ok: false, error: "Das Projekt ist mit keiner Salesforce-Opportunity verknüpft." });
        }

        const [downloaded, opportunity] = await Promise.all([
            salesforce.downloadOpportunityProjectFile(opportunityId),
            salesforce.getOpportunity(opportunityId)
        ]);
        const payload = parseProjectJson(downloaded.data);
        const validation = validateProjectImportPayload(payload);
        if (validation.missingArticleNumbers.length > 0) {
            return res.status(400).json({
                ok: false,
                error: `Diese Artikel fehlen in der Artikeldatenbank: ${validation.missingArticleNumbers.join(", ")}`,
                missingArticleNumbers: validation.missingArticleNumbers
            });
        }
        await ensureSalesforceImportCustomer(payload.project);
        const updatedProject = replaceProjectPayload(project.id, payload, {
            opportunityId,
            customerProcessNumber: opportunity?.Case__r?.CaseNumber ?? ""
        });
        res.json({ ok: true, project: updatedProject, modifiedAt: downloaded.modifiedAt });
    } catch (error) {
        res.status(400).json({ ok: false, error: error.message });
    }
});

router.post("/:id/duplicate", (req, res) => {
    const source = database.projects.prepare("SELECT * FROM projects WHERE id = ?").get(req.params.id);
    if (!source) return res.status(404).json({ success: false, error: "Projekt nicht gefunden" });

    const duplicate = database.projects.transaction(() => {
        const existingNames = new Set(database.projects.prepare("SELECT name FROM projects").all().map(item => item.name));
        const suffix = String(req.body?.copySuffix || "Kopie").trim() || "Kopie";
        const baseName = String(source.name || "Projekt").replace(new RegExp(`\\s+${suffix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\s+\\d+)?$`, "i"), "");
        let name = `${baseName} ${suffix}`;
        for (let number = 2; existingNames.has(name); number += 1) name = `${baseName} ${suffix} ${number}`;

        const excludedProjectColumns = new Set(["id", "name", "salesforceOpportunityId", "salesforceQuoteId", "salesforceSyncedAt"]);
        const projectColumns = database.projects.prepare("PRAGMA table_info(projects)").all()
            .map(column => column.name).filter(column => !excludedProjectColumns.has(column));
        const projectResult = database.projects.prepare(`INSERT INTO projects (name, ${projectColumns.join(", ")}) VALUES (@name, ${projectColumns.map(column => `@${column}`).join(", ")})`)
            .run({ ...source, name });
        const projectId = Number(projectResult.lastInsertRowid);

        const nodeColumns = database.projects.prepare("PRAGMA table_info(projectNodes)").all().map(column => column.name)
            .filter(column => !new Set(["id", "projectId", "parentId"]).has(column));
        const articleColumns = database.projects.prepare("PRAGMA table_info(projectNodeArticles)").all().map(column => column.name)
            .filter(column => !new Set(["id", "projectNodeId"]).has(column));
        const nodes = database.projects.prepare("SELECT * FROM projectNodes WHERE projectId = ? ORDER BY id").all(source.id);
        const insertNode = database.projects.prepare(`INSERT INTO projectNodes (projectId, parentId, ${nodeColumns.join(", ")}) VALUES (@projectId, @parentId, ${nodeColumns.map(column => `@${column}`).join(", ")})`);
        const insertArticle = database.projects.prepare(`INSERT INTO projectNodeArticles (projectNodeId, ${articleColumns.join(", ")}) VALUES (@projectNodeId, ${articleColumns.map(column => `@${column}`).join(", ")})`);
        const insertArticleLabelSettings = database.projects.prepare(`
            INSERT INTO projectArticleLabelSettings
                (projectNodeArticleId, inheritFromParent)
            VALUES (?, ?)
        `);
        const getArticleLabelSettings = database.projects.prepare(`
            SELECT inheritFromParent
            FROM projectArticleLabelSettings
            WHERE projectNodeArticleId = ?
        `);
        const getArticleLabels = database.projects.prepare(`
            SELECT text, color, side, sortOrder
            FROM projectArticleLabels
            WHERE projectNodeArticleId = ?
            ORDER BY sortOrder, id
        `);
        const insertArticleLabel = database.projects.prepare(`
            INSERT INTO projectArticleLabels
                (projectNodeArticleId, text, color, side, sortOrder)
            VALUES (?, ?, ?, ?, ?)
        `);
        const getNodeLabelSettings = database.projects.prepare(`
            SELECT inheritToChildren, inheritFromParent
            FROM projectNodeLabelSettings
            WHERE projectNodeId = ?
        `);
        const insertNodeLabelSettings = database.projects.prepare(`
            INSERT INTO projectNodeLabelSettings
                (projectNodeId, inheritToChildren, inheritFromParent)
            VALUES (?, ?, ?)
        `);
        const nodeIdMap = new Map();
        const articleIdMap = new Map();
        for (const node of nodes) {
            const result = insertNode.run({ ...node, projectId, parentId: node.parentId == null ? null : nodeIdMap.get(Number(node.parentId)) ?? null });
            const newNodeId = Number(result.lastInsertRowid);
            nodeIdMap.set(Number(node.id), newNodeId);
            const nodeSettings = getNodeLabelSettings.get(node.id);
            if (nodeSettings) {
                insertNodeLabelSettings.run(
                    newNodeId,
                    nodeSettings.inheritToChildren,
                    nodeSettings.inheritFromParent
                );
            }
            const articles = database.projects.prepare("SELECT * FROM projectNodeArticles WHERE projectNodeId = ? ORDER BY id").all(node.id);
            for (const article of articles) {
                const articleResult = insertArticle.run({ ...article, projectNodeId: newNodeId });
                articleIdMap.set(Number(article.id), Number(articleResult.lastInsertRowid));
                const articleSettings = getArticleLabelSettings.get(article.id);
                if (articleSettings) {
                    insertArticleLabelSettings.run(
                        articleResult.lastInsertRowid,
                        articleSettings.inheritFromParent
                    );
                }
                for (const label of getArticleLabels.all(article.id)) {
                    insertArticleLabel.run(
                        articleResult.lastInsertRowid,
                        label.text,
                        label.color,
                        label.side,
                        label.sortOrder
                    );
                }
            }
        }
        const sourceNodeIds = nodes.map(node => node.id);
        const sourceLabels = sourceNodeIds.length === 0 ? [] : database.projects.prepare(`
            SELECT * FROM projectNodeLabels
            WHERE projectNodeId IN (${sourceNodeIds.map(() => "?").join(",")})
            ORDER BY projectNodeId, sortOrder, id
        `).all(...sourceNodeIds);
        const insertLabel = database.projects.prepare(`
            INSERT INTO projectNodeLabels (projectNodeId, text, color, side, sortOrder)
            VALUES (?, ?, ?, ?, ?)
        `);
        const labelIdMap = new Map();
        for (const label of sourceLabels) {
            const newNodeId = nodeIdMap.get(Number(label.projectNodeId));
            if (newNodeId) {
                const result = insertLabel.run(newNodeId, label.text, label.color, label.side, label.sortOrder);
                labelIdMap.set(Number(label.id), Number(result.lastInsertRowid));
            }
        }
        const sourceHiddenLabels = sourceNodeIds.length === 0 ? [] : database.projects.prepare(`
            SELECT projectNodeId, sourceProjectNodeLabelId
            FROM projectNodeLabelHidden
            WHERE projectNodeId IN (${sourceNodeIds.map(() => "?").join(",")})
        `).all(...sourceNodeIds);
        const insertHiddenLabel = database.projects.prepare(`
            INSERT OR IGNORE INTO projectNodeLabelHidden
                (projectNodeId, sourceProjectNodeLabelId)
            VALUES (?, ?)
        `);
        sourceHiddenLabels.forEach(item => {
            const newNodeId = nodeIdMap.get(Number(item.projectNodeId));
            const newSourceLabelId = labelIdMap.get(Number(item.sourceProjectNodeLabelId));
            if (newNodeId && newSourceLabelId) {
                insertHiddenLabel.run(newNodeId, newSourceLabelId);
            }
        });
        const sourceArticleIds = [...articleIdMap.keys()];
        if (sourceArticleIds.length > 0) {
            const sourceHiddenArticleLabels = database.projects.prepare(`
                SELECT projectNodeArticleId, sourceProjectNodeLabelId
                FROM projectArticleLabelHidden
                WHERE projectNodeArticleId IN (${sourceArticleIds.map(() => "?").join(",")})
            `).all(...sourceArticleIds);
            const insertHiddenArticleLabel = database.projects.prepare(`
                INSERT OR IGNORE INTO projectArticleLabelHidden
                    (projectNodeArticleId, sourceProjectNodeLabelId)
                VALUES (?, ?)
            `);
            sourceHiddenArticleLabels.forEach(item => {
                const newArticleId = articleIdMap.get(Number(item.projectNodeArticleId));
                const newSourceLabelId = labelIdMap.get(Number(item.sourceProjectNodeLabelId));
                if (newArticleId && newSourceLabelId) {
                    insertHiddenArticleLabel.run(newArticleId, newSourceLabelId);
                }
            });
        }
        return { id: projectId, name };
    });

    res.json({ success: true, project: duplicate() });
});

router.put(
    "/:id",
    (req, res) => {

        const existing = database.projects.prepare(
            "SELECT salesforceCaseId FROM projects WHERE id = ?"
        ).get(req.params.id);

        database.projects.prepare(`

            UPDATE projects

            SET

                customerId = @customerId,

                name = @name,

                customerProcessNumber = @customerProcessNumber,

                salesforceCaseId = @salesforceCaseId,

                description = @description,

                projectDiscount = @projectDiscount,

                overviewColors = COALESCE(@overviewColors, overviewColors),

                searchAllArticleData = @searchAllArticleData

            WHERE id = @id

        `).run({

            id:
                req.params.id,

            customerId:
                req.body.customerId,

            name:
                req.body.name,

            customerProcessNumber:
                normalizeCustomerProcessNumber(req.body.customerProcessNumber),

            salesforceCaseId:
                req.body.salesforceCaseId === undefined
                    ? existing?.salesforceCaseId ?? null
                    : normalizeSalesforceRecordId(req.body.salesforceCaseId),

            description:
                req.body.description,

            projectDiscount:
                req.body.projectDiscount ?? 0,

            overviewColors:
                req.body.overviewColors === undefined
                    ? null
                    : typeof req.body.overviewColors === "string"
                        ? req.body.overviewColors
                        : JSON.stringify(req.body.overviewColors ?? {}),

            searchAllArticleData:
                req.body.searchAllArticleData === undefined
                    ? 1
                    : req.body.searchAllArticleData
                        ? 1
                        : 0

        });

        res.json({

            success: true

        });

    }
);

router.delete(
    "/:id",
    (req, res) => {

        const project =
            database.projects.prepare(`

                SELECT *

                FROM projects

                WHERE id = ?

            `).get(
                req.params.id
            );

        if (!project) {

            res.status(404).json({
                success: false,
                error: "Projekt nicht gefunden"
            });

            return;

        }

        const projectFiles = database.projects.prepare(`
            SELECT storedName FROM projectFiles WHERE projectId = ?
        `).all(req.params.id);

        const deleteProject =
            database.projects.transaction(projectId => {

                database.projects.prepare(`
                    DELETE FROM projectFiles
                    WHERE projectId = ?
                `).run(projectId);

                database.projects.prepare(`

                    DELETE FROM projectArticleLabels

                    WHERE projectNodeArticleId IN (
                        SELECT projectNodeArticles.id
                        FROM projectNodeArticles
                        INNER JOIN projectNodes ON projectNodes.id = projectNodeArticles.projectNodeId
                        WHERE projectNodes.projectId = ?
                    )

                `).run(projectId);
                database.projects.prepare(`
                    DELETE FROM projectArticleLabelHidden
                    WHERE projectNodeArticleId IN (
                        SELECT projectNodeArticles.id
                        FROM projectNodeArticles
                        INNER JOIN projectNodes ON projectNodes.id = projectNodeArticles.projectNodeId
                        WHERE projectNodes.projectId = ?
                    )
                `).run(projectId);
                database.projects.prepare(`
                    DELETE FROM projectArticleLabelSettings
                    WHERE projectNodeArticleId IN (
                        SELECT projectNodeArticles.id
                        FROM projectNodeArticles
                        INNER JOIN projectNodes ON projectNodes.id = projectNodeArticles.projectNodeId
                        WHERE projectNodes.projectId = ?
                    )
                `).run(projectId);

                database.projects.prepare(`

                    DELETE FROM projectNodeArticles

                    WHERE projectNodeId IN (

                        SELECT id

                        FROM projectNodes

                        WHERE projectId = ?

                    )

                `).run(
                    projectId
                );

                database.projectNodeLabels.prepare(`
                    DELETE FROM projectNodeLabels
                    WHERE projectNodeId IN (
                        SELECT id FROM projectNodes WHERE projectId = ?
                    )
                `).run(projectId);

                database.projectNodeLabelHidden.prepare(`
                    DELETE FROM projectNodeLabelHidden
                    WHERE projectNodeId IN (
                        SELECT id FROM projectNodes WHERE projectId = ?
                    )
                `).run(projectId);
                database.projectNodeLabelSettings.prepare(`
                    DELETE FROM projectNodeLabelSettings
                    WHERE projectNodeId IN (
                        SELECT id FROM projectNodes WHERE projectId = ?
                    )
                `).run(projectId);

                database.projects.prepare(`
                    DELETE FROM projectSalesforceLinks
                    WHERE projectId = ?
                `).run(projectId);

                database.projects.prepare(`

                    DELETE FROM projectNodes

                    WHERE projectId = ?

                `).run(
                    projectId
                );

                database.projects.prepare(`

                    DELETE FROM projects

                    WHERE id = ?

                `).run(
                    projectId
                );

            });

        try {
            deleteProject(
                req.params.id
            );
        } catch (error) {
            console.error("[ProjectBuilder] Project deletion failed", {
                projectId: req.params.id,
                message: error?.message ?? String(error)
            });
            res.status(500).json({
                success: false,
                error: "Projekt konnte nicht gelöscht werden."
            });
            return;
        }

        projectFiles.forEach(file => {
            try {
                removeProjectFile(file.storedName);
            } catch {
                // Die Datenbank ist bereits bereinigt; ein fehlendes Blob ist unkritisch.
            }
        });

        res.json({
            success: true
        });

    }
);

export function buildProjectExportData(
    project,
    nodes,
    nodeArticles,
    nodeLabels = [],
    articleLabels = [],
    nodeLabelSettings = [],
    nodeLabelHidden = [],
    articleLabelSettings = [],
    articleLabelHidden = []
) {

    const nodesById =
        new Map(
            nodes.map(node => [
                String(node.id),
                node
            ])
        );

    const childrenByParent =
        new Map();

    nodes.forEach(node => {

        const parentKey =
            node.parentId === null
            ||
            node.parentId === undefined
                ? "root"
                : String(node.parentId);

        if (!childrenByParent.has(parentKey)) {

            childrenByParent.set(
                parentKey,
                []
            );

        }

        childrenByParent
            .get(parentKey)
            .push(node);

    });

    childrenByParent.forEach(children => {

        children.sort(compareSortOrder);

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

    nodeArticlesByNode.forEach(articles => {

        articles.sort(compareSortOrder);

    });

    const orderedNodes =
        [];

    const nodeContextById =
        new Map();

    const walkNode =
        (
            node,
            context = {
                building: "",
                panel: "",
                field: "",
                meter: "",
                path: []
            },
            depth = 0
        ) => {

            const nextContext = {
                ...context,
                path: [
                    ...context.path,
                    node.name ?? ""
                ]
            };

            if (node.type === "building") {

                nextContext.building =
                    node.name ?? "";

            }

            if (node.type === "panel") {

                nextContext.panel =
                    node.name ?? "";

            }

            if (node.type === "field") {

                nextContext.field =
                    node.name ?? "";

            }

            if (node.type === "meter") {

                nextContext.meter =
                    node.name ?? "";

            }

            const nodeContext = {
                ...nextContext,
                depth,
                pathText:
                    nextContext.path.join(" / ")
            };

            nodeContextById.set(
                String(node.id),
                nodeContext
            );

            orderedNodes.push({
                ...node,
                ...nodeContext
            });

            (
                childrenByParent.get(
                    String(node.id)
                )
                ||
                []
            ).forEach(childNode =>
                walkNode(
                    childNode,
                    nextContext,
                    depth + 1
                )
            );

        };

    (
        childrenByParent.get("root")
        ||
        []
    ).forEach(node =>
        walkNode(node)
    );

    const positions =
        [];

    orderedNodes.forEach((node, nodeOrder) => {

        (
            nodeArticlesByNode.get(
                String(node.id)
            )
            ||
            []
        ).forEach(nodeArticle => {

            const quantity =
                Number(nodeArticle.quantity)
                ||
                1;

            const listUnitPrice =
                getListPrice(
                    nodeArticle
                );

            const discountPercent =
                getDiscountPercent(
                    nodeArticle.discountGroup,
                    project,
                    nodeArticle.specialDiscount
                );
            const specialPrice =
                getSpecialPrice(nodeArticle.specialPrice);

            const discountedUnitPrice =
                roundCurrency(
                    specialPrice === null
                        ? listUnitPrice * (1 - (discountPercent / 100))
                        : specialPrice
                );

            const listTotal =
                roundCurrency(
                    listUnitPrice
                    *
                    quantity
                );

            const discountedTotal =
                roundCurrency(
                    discountedUnitPrice
                    *
                    quantity
                );

            const position = {
                id:
                    nodeArticle.id,
                nodeId:
                    node.id,
                nodeOrder,
                positionOrder:
                    positions.length,
                sortOrder:
                    nodeArticle.sortOrder ?? 0,
                isOptional:
                    Boolean(nodeArticle.isOptional),
                isAlternative:
                    Boolean(nodeArticle.isAlternative),
                articleNumber:
                    nodeArticle.articleNumber,
                positionName:
                    nodeArticle.positionName ?? "",
                quantity,
                building:
                    node.building,
                panel:
                    node.panel,
                field:
                    node.field,
                meter:
                    node.meter,
                path:
                    node.pathText,
                manufacturerType:
                    nodeArticle.manufacturerType ?? "",
                manufacturerName:
                    nodeArticle.manufacturerName ?? "",
                description:
                    nodeArticle.description ?? "",
                ean:
                    nodeArticle.ean ?? "",
                unit:
                    nodeArticle.quantityUnit ?? "",
                listUnitPrice,
                currency:
                    nodeArticle.listPriceCurrency ?? "EUR",
                discountGroup:
                    nodeArticle.discountGroup ?? "",
                specialDiscount:
                    nodeArticle.specialDiscount ?? null,
                specialPrice,
                discountPercent,
                discountedUnitPrice,
                listTotal,
                discountTotal:
                    roundCurrency(
                        listTotal
                        -
                        discountedTotal
                    ),
                discountedTotal
            };

            position.icon =
                getExportIconName(
                    position
                );

            positions.push(
                position
            );

        });

    });

    const totals =
        positions.filter(position =>
            !position.isOptional
            &&
            !position.isAlternative
        ).reduce(
            (sum, position) => ({
                listPrice:
                    sum.listPrice
                    +
                    position.listTotal,
                discount:
                    sum.discount
                    +
                    position.discountTotal,
                discountedPrice:
                    sum.discountedPrice
                    +
                    position.discountedTotal,
                projectDiscountablePrice:
                    sum.projectDiscountablePrice
                    +
                    (
                        position.specialPrice === null
                            ? position.discountedTotal
                            : 0
                    )
            }),
            {
                listPrice: 0,
                discount: 0,
                discountedPrice: 0,
                projectDiscountablePrice: 0,
                optionalAlternativeTotal: 0
            }
        );

    const projectDiscountPercent =
        normalizeDiscountPercent(
            project.projectDiscount
        );

    totals.projectDiscount =
        roundCurrency(
            totals.projectDiscountablePrice
            *
            (projectDiscountPercent / 100)
        );

    totals.discountedPrice =
        roundCurrency(
            totals.discountedPrice
            -
            totals.projectDiscount
        );

    totals.optionalAlternativeTotal =
        roundCurrency(
            positions
                .filter(position =>
                    position.isOptional
                    ||
                    position.isAlternative
                )
                .reduce(
                    (sum, position) =>
                        sum
                        +
                        getPositionDiscountedTotal(
                            position,
                            project
                        ),
                    0
                )
        );

    const nodeTotals =
        calculateExportNodeTotals(
            nodes,
            positions,
            projectDiscountPercent
        );

    return {
        project,
        nodes,
        nodesById,
        orderedNodes,
        positions,
        nodeLabels,
        articleLabels,
        nodeLabelSettings,
        nodeLabelHidden,
        articleLabelSettings,
        articleLabelHidden,
        nodeTotals,
        totals
    };

}

function readProjectImportPayload(
    file
) {

    if (!file?.path) {

        throw new Error("Keine Importdatei hochgeladen.");

    }

    if (!/\.json$/i.test(file.originalname ?? "")) {
        throw new Error("Bitte eine ProjectBuilder-Projektdatei (.projectbuilder.json) auswählen.");
    }
    return parseProjectJson(fs.readFileSync(file.path));

}

function validateProjectImportPayload(
    payload
) {

    if (payload?.format && payload.format !== projectFileFormat) {
        throw new Error("Die Datei ist keine ProjectBuilder-Projektdatei.");
    }
    if (Number(payload?.schemaVersion ?? 1) > projectFileSchemaVersion) {
        throw new Error("Die Projektdatei wurde mit einer neueren ProjectBuilder-Version erstellt.");
    }

    if (
        !payload.project
        ||
        !Array.isArray(payload.nodes)
        ||
        !Array.isArray(payload.positions)
    ) {

        throw new Error("Importdaten enthalten kein gültiges Projekt.");

    }

    const nodeIds =
        new Set(
            payload.nodes.map(node =>
                String(node.id)
            )
        );

    const positionsWithMissingNode =
        payload.positions.filter(position =>
            !nodeIds.has(
                String(position.nodeId)
            )
        );

    if (positionsWithMissingNode.length > 0) {

        throw new Error("Mindestens eine Position verweist auf eine fehlende Strukturposition.");

    }

    const labels = payload.labels ?? payload.nodeLabels ?? [];
    if (!Array.isArray(labels)) {
        throw new Error("Die Labels der Projektdatei sind ungültig.");
    }
    if (labels.some(label => !label || !nodeIds.has(String(label.nodeId ?? label.projectNodeId)))) {
        throw new Error("Mindestens ein Label verweist auf eine fehlende Strukturposition.");
    }
    const nodeLabelSettings = payload.nodeLabelSettings ?? [];
    if (!Array.isArray(nodeLabelSettings)) {
        throw new Error("Die Vererbungseinstellungen der Projektdatei sind ungültig.");
    }
    if (nodeLabelSettings.some(setting => !setting || !nodeIds.has(String(setting.nodeId ?? setting.projectNodeId)))) {
        throw new Error("Mindestens eine Vererbungseinstellung verweist auf eine fehlende Strukturposition.");
    }
    const nodeLabelIds = new Set(labels.map(label => String(label.id)).filter(Boolean));
    const nodeLabelHidden = payload.nodeLabelHidden ?? [];
    if (!Array.isArray(nodeLabelHidden)) {
        throw new Error("Die ausgeblendeten Labels der Projektdatei sind ungültig.");
    }
    if (nodeLabelHidden.some(item => !item
        || !nodeIds.has(String(item.nodeId ?? item.projectNodeId))
        || !nodeLabelIds.has(String(item.sourceLabelId ?? item.sourceProjectNodeLabelId)))) {
        throw new Error("Mindestens eine Label-Ausnahme verweist auf eine fehlende Position.");
    }
    const articleLabels = payload.articleLabels ?? [];
    if (!Array.isArray(articleLabels)) {
        throw new Error("Die Artikel-Labels der Projektdatei sind ungültig.");
    }
    const articleIds = new Set(payload.positions.map(position => String(position.id)));
    if (articleLabels.some(label => !label || !articleIds.has(String(label.articleId ?? label.projectNodeArticleId)))) {
        throw new Error("Mindestens ein Artikel-Label verweist auf eine fehlende Artikelposition.");
    }
    const articleLabelSettings = payload.articleLabelSettings ?? [];
    if (!Array.isArray(articleLabelSettings)) {
        throw new Error("Die Artikel-Vererbungseinstellungen der Projektdatei sind ungÃ¼ltig.");
    }
    if (articleLabelSettings.some(setting => !setting || !articleIds.has(String(setting.articleId ?? setting.projectNodeArticleId)))) {
        throw new Error("Mindestens eine Artikel-Vererbungseinstellung verweist auf eine fehlende Artikelposition.");
    }
    const articleLabelHidden = payload.articleLabelHidden ?? [];
    if (!Array.isArray(articleLabelHidden)) {
        throw new Error("Die ausgeblendeten Artikel-Labels der Projektdatei sind ungÃ¼ltig.");
    }
    if (articleLabelHidden.some(item => !item
        || !articleIds.has(String(item.articleId ?? item.projectNodeArticleId))
        || !nodeLabelIds.has(String(item.sourceLabelId ?? item.sourceProjectNodeLabelId)))) {
        throw new Error("Mindestens eine Artikel-Label-Ausnahme verweist auf eine ungÃ¼ltige Position.");
    }

    const articleNumbers =
        Array.from(
            new Set(
                payload.positions
                    .map(position =>
                        String(position.articleNumber ?? "")
                            .trim()
                    )
                    .filter(Boolean)
            )
        );

    const existingArticleNumbers =
        new Set(
            database.articles.prepare(`

                SELECT articleNumber

                FROM articles

            `).all()
                .map(article =>
                    String(article.articleNumber)
                )
        );

    const missingArticleNumbers =
        articleNumbers.filter(articleNumber =>
            !existingArticleNumbers.has(articleNumber)
        );

    return {
        missingArticleNumbers
    };

}

function importProjectPayload(payload, options = {}) {

    const transaction =
        database.projects.transaction(() => {

            const insertProject =
                database.projects.prepare(`

                    INSERT INTO projects (
                        customerId,
                        name,
                        customerProcessNumber,
                        salesforceCaseId,
                        description,
                        projectDiscount,
                        searchAllArticleData,
                        overviewColors,
                        salesforceOpportunityId,
                        salesforceQuoteId,
                        salesforceSyncedAt
                    )

                    VALUES (
                        @customerId,
                        @name,
                        @customerProcessNumber,
                        @salesforceCaseId,
                        @description,
                        @projectDiscount,
                        @searchAllArticleData,
                        @overviewColors,
                        @salesforceOpportunityId,
                        @salesforceQuoteId,
                        @salesforceSyncedAt
                    )

                `);

            const insertNode =
                database.projects.prepare(`

                    INSERT INTO projectNodes (
                        projectId,
                        parentId,
                        type,
                        name,
                        sortOrder,
                        physicalQuantity,
                        deviceDesignation,
                        dataCollectionLocation,
                        fundingObject,
                        responsibility,
                        collectionFrequency,
                        thirdPartyQuantity,
                        overviewColor
                    )

                    VALUES (
                        @projectId,
                        @parentId,
                        @type,
                        @name,
                        @sortOrder,
                        @physicalQuantity,
                        @deviceDesignation,
                        @dataCollectionLocation,
                        @fundingObject,
                        @responsibility,
                        @collectionFrequency,
                        @thirdPartyQuantity,
                        @overviewColor
                    )

                `);

            const insertPosition =
                database.projects.prepare(`

                    INSERT INTO projectNodeArticles (
                        projectNodeId,
                        articleNumber,
                        quantity,
                        positionName,
                        sortOrder,
                        isOptional,
                        isAlternative,
                        specialDiscount,
                        specialPrice
                    )

                    VALUES (
                        @projectNodeId,
                        @articleNumber,
                        @quantity,
                        @positionName,
                        @sortOrder,
                        @isOptional,
                        @isAlternative,
                        @specialDiscount,
                        @specialPrice
                    )

                `);

            const projectResult =
                insertProject.run({
                    customerId:
                        getImportCustomerId(payload.project),
                    name:
                        payload.project.name ?? "Importiertes Projekt",
                    customerProcessNumber:
                        normalizeCustomerProcessNumber(
                            options.customerProcessNumber ?? payload.project.customerProcessNumber
                        ),
                    salesforceCaseId: options.preserveSalesforceLinks
                        ? normalizeSalesforceRecordId(
                            options.salesforceCaseId ?? payload.project.salesforceCaseId
                        )
                        : null,
                    description:
                        payload.project.description ?? "",
                    projectDiscount:
                        payload.project.projectDiscount ?? 0,
                    searchAllArticleData:
                        payload.project.searchAllArticleData === undefined
                            ? 1
                            : payload.project.searchAllArticleData
                                ? 1
                                : 0,
                    overviewColors:
                        typeof payload.project.overviewColors === "string"
                            ? payload.project.overviewColors
                            : JSON.stringify(payload.project.overviewColors ?? {}),
                    salesforceOpportunityId: options.preserveSalesforceLinks
                        ? options.opportunityId ?? payload.project.salesforceOpportunityId ?? null : null,
                    salesforceQuoteId: options.preserveSalesforceLinks
                        ? payload.project.salesforceQuoteId ?? null : null,
                    salesforceSyncedAt: options.preserveSalesforceLinks ? new Date().toISOString() : null
                });

            const newProjectId =
                projectResult.lastInsertRowid;

            const oldToNewNodeId =
                new Map();
            const oldToNewArticleId =
                new Map();

            getNodesInImportOrder(
                payload.nodes
            ).forEach(node => {

                const parentId =
                    node.parentId === null
                    ||
                    node.parentId === undefined
                        ? null
                        : oldToNewNodeId.get(
                            String(node.parentId)
                        );

                const result =
                    insertNode.run({
                        projectId:
                            newProjectId,
                        parentId:
                            parentId ?? null,
                        type:
                            node.type,
                        name:
                            node.name ?? "",
                        sortOrder:
                            Number(node.sortOrder) || 0,
                        physicalQuantity:
                            node.physicalQuantity ?? "kWh",
                        deviceDesignation:
                            node.deviceDesignation ?? "",
                        dataCollectionLocation:
                            node.dataCollectionLocation ?? "",
                        fundingObject:
                            node.fundingObject ?? "",
                        responsibility:
                            node.responsibility ?? "",
                        collectionFrequency:
                            node.collectionFrequency ?? "",
                        thirdPartyQuantity:
                            node.thirdPartyQuantity ?? "",
                        overviewColor:
                            node.overviewColor ?? ""
                    });

                oldToNewNodeId.set(
                    String(node.id),
                    result.lastInsertRowid
                );

            });

            payload.positions
                .slice()
                .sort(compareSortOrder)
                .forEach(position => {

                    const newNodeId =
                        oldToNewNodeId.get(
                            String(position.nodeId)
                        );

                    if (!newNodeId) {

                        throw new Error("Position konnte keiner importierten Strukturposition zugeordnet werden.");

                    }

                    const positionResult = insertPosition.run({
                        projectNodeId:
                            newNodeId,
                        articleNumber:
                            String(position.articleNumber ?? "")
                                .trim(),
                        quantity:
                            Number(position.quantity) || 1,
                        positionName:
                            position.positionName || null,
                        sortOrder:
                            Number(position.sortOrder) || 0,
                        isOptional:
                            position.isOptional ? 1 : 0,
                        isAlternative:
                            position.isAlternative ? 1 : 0,
                        specialDiscount:
                            position.specialDiscount ?? null,
                        specialPrice:
                            position.specialPrice ?? null
                    });
                    oldToNewArticleId.set(
                        String(position.id),
                        positionResult.lastInsertRowid
                    );

                });

            const insertLabel = database.projects.prepare(`
                INSERT INTO projectNodeLabels (projectNodeId, text, color, side, sortOrder)
                VALUES (@projectNodeId, @text, @color, @side, @sortOrder)
            `);
            const oldToNewNodeLabelId = new Map();

            (payload.labels ?? payload.nodeLabels ?? []).forEach((label, index) => {
                const projectNodeId = oldToNewNodeId.get(String(label.nodeId ?? label.projectNodeId));
                if (!projectNodeId || !String(label.text ?? "").trim()) {
                    return;
                }
                const labelResult = insertLabel.run({
                    projectNodeId,
                    text: String(label.text).trim().slice(0, 80),
                    color: /^#[0-9a-f]{6}$/i.test(String(label.color ?? "")) ? String(label.color).toLowerCase() : "#2f6fb4",
                    side: label.side === "right" ? "right" : "left",
                    sortOrder: Number.isFinite(Number(label.sortOrder)) ? Math.max(0, Number(label.sortOrder)) : index
                });
                if (label.id != null) {
                    oldToNewNodeLabelId.set(String(label.id), labelResult.lastInsertRowid);
                }
            });

            const insertLabelSetting = database.projects.prepare(`
                INSERT INTO projectNodeLabelSettings
                    (projectNodeId, inheritToChildren, inheritFromParent)
                VALUES (?, ?, ?)
                ON CONFLICT(projectNodeId) DO UPDATE SET
                    inheritToChildren = excluded.inheritToChildren,
                    inheritFromParent = excluded.inheritFromParent
            `);
            (payload.nodeLabelSettings ?? []).forEach(setting => {
                const projectNodeId = oldToNewNodeId.get(String(setting.nodeId ?? setting.projectNodeId));
                if (projectNodeId) {
                    insertLabelSetting.run(
                        projectNodeId,
                        setting.inheritToChildren === false ? 0 : 1,
                        setting.inheritFromParent === false ? 0 : 1
                    );
                }
            });
            const insertHiddenLabel = database.projects.prepare(`
                INSERT OR IGNORE INTO projectNodeLabelHidden
                    (projectNodeId, sourceProjectNodeLabelId)
                VALUES (?, ?)
            `);
            (payload.nodeLabelHidden ?? []).forEach(item => {
                const projectNodeId = oldToNewNodeId.get(String(item.nodeId ?? item.projectNodeId));
                const sourceLabelId = oldToNewNodeLabelId.get(String(item.sourceLabelId ?? item.sourceProjectNodeLabelId));
                if (projectNodeId && sourceLabelId) {
                    insertHiddenLabel.run(projectNodeId, sourceLabelId);
                }
            });

            const insertArticleLabel = database.projects.prepare(`
                INSERT INTO projectArticleLabels
                    (projectNodeArticleId, text, color, side, sortOrder)
                VALUES (@projectNodeArticleId, @text, @color, @side, @sortOrder)
            `);
            (payload.articleLabels ?? []).forEach((label, index) => {
                const projectNodeArticleId = oldToNewArticleId.get(String(label.articleId ?? label.projectNodeArticleId));
                if (!projectNodeArticleId || !String(label.text ?? "").trim()) return;
                insertArticleLabel.run({
                    projectNodeArticleId,
                    text: String(label.text).trim().slice(0, 80),
                    color: /^#[0-9a-f]{6}$/i.test(String(label.color ?? "")) ? String(label.color).toLowerCase() : "#2f6fb4",
                    side: label.side === "right" ? "right" : "left",
                    sortOrder: Number.isFinite(Number(label.sortOrder)) ? Math.max(0, Number(label.sortOrder)) : index
                });
            });
            const insertArticleLabelSetting = database.projects.prepare(`
                INSERT INTO projectArticleLabelSettings
                    (projectNodeArticleId, inheritFromParent)
                VALUES (?, ?)
                ON CONFLICT(projectNodeArticleId) DO UPDATE SET
                    inheritFromParent = excluded.inheritFromParent
            `);
            (payload.articleLabelSettings ?? []).forEach(setting => {
                const projectNodeArticleId = oldToNewArticleId.get(String(setting.articleId ?? setting.projectNodeArticleId));
                if (projectNodeArticleId) {
                    insertArticleLabelSetting.run(
                        projectNodeArticleId,
                        setting.inheritFromParent === false ? 0 : 1
                    );
                }
            });
            const insertHiddenArticleLabel = database.projects.prepare(`
                INSERT OR IGNORE INTO projectArticleLabelHidden
                    (projectNodeArticleId, sourceProjectNodeLabelId)
                VALUES (?, ?)
            `);
            (payload.articleLabelHidden ?? []).forEach(item => {
                const projectNodeArticleId = oldToNewArticleId.get(String(item.articleId ?? item.projectNodeArticleId));
                const sourceLabelId = oldToNewNodeLabelId.get(String(item.sourceLabelId ?? item.sourceProjectNodeLabelId));
                if (projectNodeArticleId && sourceLabelId) {
                    insertHiddenArticleLabel.run(projectNodeArticleId, sourceLabelId);
                }
            });

            return database.projects.prepare(`

                SELECT *

                FROM projects

                WHERE id = ?

            `).get(
                newProjectId
            );

        });

    return transaction();

}

function getImportCustomerId(project) {

    const linkedCustomer = project.customerSalesforceId
        ? database.customers.prepare("SELECT id FROM customers WHERE salesforceId = ?").get(project.customerSalesforceId)
        : project.customerNumber
            ? database.customers.prepare("SELECT id FROM customers WHERE customerNumber = ?").get(project.customerNumber)
            : null;
    if (linkedCustomer) return linkedCustomer.id;

    const customerId = project.customerId;

    if (!customerId) {

        return null;

    }

    const customer =
        database.customers.prepare(`

            SELECT id

            FROM customers

            WHERE id = ?

        `).get(
            customerId
        );

    return customer?.id ?? null;

}

function getNodesInImportOrder(
    nodes
) {

    const nodesByParent =
        new Map();

    nodes.forEach(node => {

        const parentKey =
            node.parentId === null
            ||
            node.parentId === undefined
                ? "root"
                : String(node.parentId);

        if (!nodesByParent.has(parentKey)) {

            nodesByParent.set(
                parentKey,
                []
            );

        }

        nodesByParent
            .get(parentKey)
            .push(node);

    });

    nodesByParent.forEach(children =>
        children.sort(compareSortOrder)
    );

    const orderedNodes =
        [];

    const appendChildren =
        parentKey => {

            (
                nodesByParent.get(parentKey)
                ||
                []
            ).forEach(node => {

                orderedNodes.push(node);

                appendChildren(
                    String(node.id)
                );

            });

        };

    appendChildren("root");

    return orderedNodes;

}

function removeUploadedFile(
    file
) {

    if (!file?.path) {

        return;

    }

    try {

        fs.unlinkSync(
            file.path
        );

    } catch (error) {

        // Upload cleanup should not hide the import result.

    }

}

function buildProjectWorkbook(
    exportData
) {

    const workbook =
        XLSX.utils.book_new();

    const projectSheet =
        buildProjectSheet(
            exportData
        );

    const positionsSheet =
        buildPositionsSheet(
            exportData.positions
        );

    const printSheet =
        buildPrintableStructureSheet(
            exportData
        );

    const printSheetListPrices =
        buildPrintableStructureSheet(
            exportData,
            {
                includeDiscounts: false,
                priceMode: "list",
                sheetTitle: "Projektstruktur Listenpreise"
            }
        );

    const printSheetEffectivePrices =
        buildPrintableStructureSheet(
            exportData,
            {
                includeDiscounts: false,
                priceMode: "discounted",
                sheetTitle: "Projektstruktur effektive Preise"
            }
        );

    const printSheetWithoutPrices =
        buildPrintableStructureSheet(
            exportData,
            {
                includePrices: false,
                includeDiscounts: false,
                sheetTitle: "Projektstruktur ohne Preise"
            }
        );

    const commercialSheet =
        buildCommercialSummarySheet(
            exportData
        );

    const structureSheet =
        buildStructureSheet(
            exportData.orderedNodes
        );

    XLSX.utils.book_append_sheet(
        workbook,
        projectSheet,
        "Projekt"
    );

    XLSX.utils.book_append_sheet(
        workbook,
        printSheet,
        "Druckansicht"
    );

    XLSX.utils.book_append_sheet(
        workbook,
        printSheetListPrices,
        "Druck Listenpreise"
    );

    XLSX.utils.book_append_sheet(
        workbook,
        printSheetEffectivePrices,
        "Druck effektive Preise"
    );

    XLSX.utils.book_append_sheet(
        workbook,
        printSheetWithoutPrices,
        "Druck ohne Preise"
    );

    XLSX.utils.book_append_sheet(
        workbook,
        commercialSheet,
        "Kaufmännisch"
    );

    XLSX.utils.book_append_sheet(
        workbook,
        positionsSheet,
        "Positionen"
    );

    XLSX.utils.book_append_sheet(
        workbook,
        structureSheet,
        "Struktur"
    );

    workbook.Props = {
        Title:
            exportData.project.name ?? "Projekt",
        Subject:
            "ProjectBuilder Export",
        Author:
            "ProjectBuilder",
        CreatedDate:
            new Date()
    };

    return workbook;

}

export async function buildProjectWorkbookBuffer(
    exportData
) {

    const workbook =
        new ExcelJS.Workbook();

    workbook.creator =
        "ProjectBuilder";

    workbook.created =
        new Date();

    workbook.modified =
        new Date();

    const imageCache =
        new Map();

    buildExcelProjectSheet(
        workbook,
        exportData
    );

    buildExcelCommissioningSheet(
        workbook,
        exportData
    );

    buildExcelPrintableStructureSheet(
        workbook,
        exportData,
        imageCache
    );

    buildExcelPrintableStructureSheet(
        workbook,
        exportData,
        imageCache,
        {
            sheetName: "Druck Listenpreise",
            includeDiscounts: false,
            priceMode: "list",
            title: "Projektstruktur Listenpreise"
        }
    );

    buildExcelPrintableStructureSheet(
        workbook,
        exportData,
        imageCache,
        {
            sheetName: "Druck effektive Preise",
            includeDiscounts: false,
            priceMode: "discounted",
            title: "Projektstruktur effektive Preise"
        }
    );

    buildExcelPrintableStructureSheet(
        workbook,
        exportData,
        imageCache,
        {
            sheetName: "Druck ohne Preise",
            includePrices: false,
            includeDiscounts: false,
            title: "Projektstruktur ohne Preise"
        }
    );

    buildExcelCommercialSummarySheet(
        workbook,
        exportData,
        imageCache
    );

    buildExcelDataCollectionPlanSheet(
        workbook,
        exportData
    );

    buildExcelPositionsSheet(
        workbook,
        exportData.positions,
        imageCache
    );

    buildExcelStructureSheet(
        workbook,
        exportData.orderedNodes
    );

    return await workbook.xlsx.writeBuffer();

}

export async function buildWordTenderBuffer(exportData, priceMode) {
    const { project, positions } = exportData;
    const showPrices = priceMode !== "none";
    const children = [janitzaHeading("1", project.name || "Projekt", 20)];

    children.push(janitzaLabel("Kunde: ", project.customerName || ""));
    children.push(janitzaLabel("Kundennummer: ", project.customerNumber || ""));
    children.push(janitzaLabel("Kundenvorgangsnummer: ", project.customerProcessNumber || "", 0, 120));

    if (project.description) {
        String(project.description).split(/\r?\n/).forEach(line => {
            children.push(janitzaText(line || " "));
        });
    }

    children.push(new Paragraph({
        children: [new TextRun({ text: "Vorbemerkungen", bold: true, size: 20 })],
        indent: { left: 1040 },
        spacing: { before: 240, after: 80, line: 240 },
        keepNext: true
    }));
    children.push(janitzaText(
        "Die nachfolgenden Positionen basieren auf den technischen " +
        "Ausschreibungstexten der ausgewählten Artikel. Mengen und technische " +
        "Angaben sind vor der Angebotsabgabe zu prüfen."
    ));
    children.push(janitzaText(
        "Die beschriebenen Einzelkomponenten sind entsprechend der jeweiligen " +
        "Projektanforderungen fachgerecht zu einer Systemlösung zu kombinieren."
    ));
    children.push(new Paragraph({
        children: [
            new TextRun({ text: "Preisbasis: ", bold: true, size: 20 }),
            new TextRun({
                text: showPrices
                    ? `${priceMode === "list" ? "Listenpreise" : "rabattierte Preise"} (netto)`
                    : "Preise vom Bieter einzutragen",
                size: 20
            })
        ],
        indent: { left: 1040 },
        spacing: { before: 80, after: 320, line: 240 }
    }));

    let previousPath = null;
    let groupNumber = 0;
    let positionInGroup = 0;
    positions.forEach(position => {
        if (position.path !== previousPath) {
            groupNumber += 1;
            positionInGroup = 0;
            children.push(janitzaHeading(`1.${groupNumber}`, position.path || "Projektpositionen"));
            previousPath = position.path;
        }

        positionInGroup += 1;
        const number = `1.${groupNumber}.${positionInGroup}`;
        const label = position.positionName || position.manufacturerType || position.articleNumber;
        const suffix = position.isOptional
            ? " (Bedarfsposition)"
            : position.isAlternative ? " (Alternativposition)" : "";
        children.push(janitzaHeading(number, `${label}${suffix}`));

        String(position.description || "Kein Ausschreibungstext hinterlegt.")
            .split(/\r?\n/)
            .forEach(line => children.push(janitzaText(line || " ")));

        children.push(janitzaLabel("Hersteller: ", position.manufacturerName || "Janitza electronics GmbH", 240));
        children.push(janitzaLabel("Typ: ", position.manufacturerType || label));
        children.push(janitzaLabel("Artikelnr.: ", position.articleNumber, 0, 120));

        const unitPrice = showPrices
            ? formatTenderMoney(getTenderUnitPrice(position, priceMode, project)).replace(/\sEUR$/, "")
            : "...........";
        const totalPrice = showPrices
            ? formatTenderMoney(getTenderTotal(position, priceMode, project)).replace(/\sEUR$/, "")
            : "...........";
        children.push(new Table({
            width: { size: 6900, type: WidthType.DXA },
            indent: { size: 1040, type: WidthType.DXA },
            alignment: AlignmentType.LEFT,
            layout: TableLayoutType.FIXED,
            columnWidths: [2300, 2300, 2300],
            margins: { marginUnitType: WidthType.DXA, left: 0, right: 0 },
            rows: [new TableRow({ children: [
                janitzaCell(`Menge: ${formatTenderQuantity(position.quantity) || "..........."} ${position.unit || "Stk"}`, 2300, true),
                janitzaCell(`Preis: ${unitPrice} €`, 2300, true),
                janitzaCell(`GP: ${totalPrice} €`, 2300, true)
            ] })]
        }));
        children.push(new Paragraph({ spacing: { after: 120 } }));
    });

    return Packer.toBuffer(new Document({
        creator: "ProjectBuilder",
        title: `Ausschreibung ${project.name || "Projekt"}`,
        styles: { default: { document: {
            run: { font: "Arial", size: 20 },
            paragraph: { spacing: { after: 0, line: 240 } }
        } } },
        sections: [{
            properties: { page: { margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 } } },
            children
        }]
    }));
}

function janitzaHeading(number, text, size = 19) {
    return new Paragraph({
        children: [
            new TextRun({ text: number, bold: true, size }),
            new TextRun({ text: "\t" }),
            new TextRun({ text, bold: true, size })
        ],
        tabStops: [{ type: TabStopType.LEFT, position: 1035 }],
        indent: { left: 1035, hanging: 1035 },
        spacing: { before: 120, after: 0, line: 240 },
        keepNext: true
    });
}

function janitzaText(text) {
    return new Paragraph({
        children: [new TextRun({ text, size: 20 })],
        indent: { left: 1040 },
        spacing: { after: 0, line: 240 },
        keepLines: true
    });
}

function janitzaLabel(label, value, before = 0, after = 0) {
    return new Paragraph({
        children: [
            new TextRun({ text: label, bold: true, size: 20 }),
            new TextRun({ text: value, size: 20 })
        ],
        indent: { left: 1040 },
        spacing: { before, after, line: 240 }
    });
}

function janitzaCell(text, width, bold = false, size = 18) {
    return new TableCell({
        width: { size: width, type: WidthType.DXA },
        borders: {
            top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL },
            left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL }
        },
        children: [new Paragraph({
            children: [new TextRun({ text, bold, size })],
            spacing: { before: 100, after: 100, line: 240 }
        })]
    });
}

async function buildLegacyWordTenderBuffer(
    exportData,
    priceMode
) {
    const { project, positions } = exportData;
    const showPrices = priceMode !== "none";
    const children = [
        new Paragraph({
            text: "Leistungsverzeichnis",
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            spacing: { after: 360 }
        }),
        new Paragraph({
            children: [new TextRun({ text: project.name || "Projekt", bold: true, size: 32 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 }
        }),
        new Paragraph({ text: project.description || "", alignment: AlignmentType.CENTER }),
        new Paragraph({ text: `Auftraggeber: ${project.customerName || "____________________________"}` }),
        new Paragraph({ text: `Kundennummer: ${project.customerNumber || ""}` }),
        new Paragraph({ text: `Kundenvorgangsnummer: ${project.customerProcessNumber || ""}` }),
        new Paragraph({ text: `Projektnummer: ${project.id ?? ""}` }),
        new Paragraph({ text: `Erstellt am: ${new Intl.DateTimeFormat("de-DE").format(new Date())}` }),
        new Paragraph({
            text: showPrices
                ? `Preisbasis: ${priceMode === "list" ? "Listenpreise" : "rabattierte Preise"} (netto)`
                : "Preise: vom Bieter einzutragen",
            spacing: { after: 360 }
        }),
        new Paragraph({ text: "Allgemeine Hinweise", heading: HeadingLevel.HEADING_1 }),
        new Paragraph({
            text: "Die Mengen und technischen Angaben sind vor Angebotsabgabe zu prüfen. Die Produkttexte beschreiben Einzelkomponenten; ihre Kombination zu einer Systemlösung setzt eine fachgerechte Planung voraus. Gleichwertige Fabrikate sind nur zulässig, soweit dies durch den Auftraggeber gestattet wird.",
            spacing: { after: 300 }
        }),
        new Paragraph({ text: "Leistungspositionen", heading: HeadingLevel.HEADING_1 })
    ];

    let previousPath = null;
    let groupNumber = 0;
    let positionInGroup = 0;
    positions.forEach((position, index) => {
        if (position.path !== previousPath) {
            groupNumber += 1;
            positionInGroup = 0;
            children.push(new Paragraph({
                children: [new TextRun({
                    text: position.path || "Projektpositionen",
                    bold: true,
                    size: 20
                })],
                pageBreakBefore: index > 0,
                spacing: { before: 120, after: 180 }
            }));
            previousPath = position.path;
        }
        positionInGroup += 1;
        const number = `1.${groupNumber}.${positionInGroup}`;
        const label = position.positionName || position.manufacturerType || position.articleNumber;
        children.push(new Paragraph({
            children: [
                new TextRun({ text: number, bold: true, size: 18 }),
                new TextRun({ text: `    ${label}`, bold: true, size: 18 }),
                new TextRun({ text: position.isOptional ? "  (Bedarfsposition)" : position.isAlternative ? "  (Alternativposition)" : "", italics: true, size: 18 })
            ],
            spacing: { before: 120, after: 100 },
            keepNext: true
        }));

        if (position.manufacturerType && position.manufacturerType !== label) {
            children.push(new Paragraph({
                children: [new TextRun({ text: position.manufacturerType, bold: true, size: 18 })],
                spacing: { after: 100 },
                keepNext: true
            }));
        }

        const descriptionLines = String(
            position.description || "Kein Ausschreibungstext hinterlegt."
        ).split(/\r?\n/);
        descriptionLines.forEach(line => {
            children.push(new Paragraph({
                children: [new TextRun({ text: line || " ", size: 18 })],
                spacing: { after: line ? 55 : 90 },
                keepLines: true
            }));
        });

        children.push(new Paragraph({
            children: [
                new TextRun({ text: "Fabrikat: ", bold: true, size: 18 }),
                new TextRun({ text: position.manufacturerName || "Janitza electronics GmbH", size: 18 })
            ],
            spacing: { before: 140, after: 45 }
        }));
        children.push(new Paragraph({
            children: [
                new TextRun({ text: "Typ: ", bold: true, size: 18 }),
                new TextRun({ text: position.manufacturerType || label, size: 18 })
            ],
            spacing: { after: 45 }
        }));
        children.push(new Paragraph({
            children: [
                new TextRun({ text: "Art.-Nr.: ", bold: true, size: 18 }),
                new TextRun({ text: position.articleNumber, size: 18 })
            ],
            spacing: { after: 100 }
        }));

        children.push(new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: "808080" },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: "808080" },
                left: { style: BorderStyle.NIL },
                right: { style: BorderStyle.NIL },
                insideHorizontal: { style: BorderStyle.NIL },
                insideVertical: { style: BorderStyle.NIL }
            },
            rows: [new TableRow({ children: [
                tenderCell(`${formatTenderQuantity(position.quantity)} ${position.unit || "Stk."}`, 22),
                tenderCell(`Art.-Nr. ${position.articleNumber}`, 28),
                tenderCell(showPrices ? `EP ${formatTenderMoney(getTenderUnitPrice(position, priceMode, project))}` : "EP __________________", 25),
                tenderCell(showPrices ? `GP ${formatTenderMoney(getTenderTotal(position, priceMode, project))}` : "GP __________________", 25)
            ] })]
        }));
    });

    const total = positions
        .filter(position => !position.isOptional && !position.isAlternative)
        .reduce((sum, position) => sum + getTenderTotal(position, priceMode, project), 0);
    children.push(new Paragraph({ text: "LV-Zusammenfassung", heading: HeadingLevel.HEADING_1, spacing: { before: 360 } }));
    children.push(new Paragraph({
        children: [new TextRun({
            text: showPrices ? `Gesamtsumme netto: ${formatTenderMoney(total)}` : "Angebotssumme netto: ____________________ EUR",
            bold: true
        })]
    }));
    children.push(new Paragraph({ text: "Ort, Datum: ____________________    Stempel/Unterschrift: ______________________________", spacing: { before: 480 } }));

    return Packer.toBuffer(new Document({
        creator: "ProjectBuilder",
        title: `Ausschreibung ${project.name || "Projekt"}`,
        styles: {
            default: {
                document: {
                    run: { font: "Arial", size: 18 },
                    paragraph: { spacing: { after: 80, line: 240 } }
                }
            }
        },
        sections: [{
            properties: {
                page: {
                    margin: {
                        top: 850,
                        right: 1020,
                        bottom: 850,
                        left: 1020
                    }
                }
            },
            children
        }]
    }));
}

function tenderCell(text, width = 25) {
    return new TableCell({
        width: { size: width, type: WidthType.PERCENTAGE },
        children: [new Paragraph({
            children: [new TextRun({ text, size: 17 })],
            spacing: { before: 35, after: 35 }
        })]
    });
}

export function buildGaebTenderXml(exportData, priceMode, gaebType) {
    const { project, positions } = exportData;
    const priced = priceMode !== "none";
    const dataType = gaebType;
    const items = positions.map((position, index) => {
        const itemNumber = String(index + 1).padStart(4, "0");
        const label = position.positionName || position.manufacturerType || position.articleNumber;
        const price = priced
            ? `<UP>${getTenderUnitPrice(position, priceMode, project).toFixed(2)}</UP><IT>${getTenderTotal(position, priceMode, project).toFixed(2)}</IT>`
            : "";
        return `<Item ID="ID_${itemNumber}">
<RNoPart>${itemNumber}</RNoPart><Qty>${Number(position.quantity).toFixed(3)}</Qty><QU>${escapeXml(position.unit || "Stk")}</QU>
<Description><CompleteText><DetailTxt><Text><span>${escapeXml(position.description || label)}</span></Text></DetailTxt><OutlineText><OutlTxt><TextOutlTxt>${escapeXml(label)}</TextOutlTxt></OutlTxt></OutlineText></CompleteText></Description>
<Provis>${position.isOptional ? "true" : "false"}</Provis>${price}</Item>`;
    }).join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>
<GAEB xmlns="http://www.gaeb.de/GAEB_DA_XML/DA${dataType}/3.2">
<GAEBInfo><Version>3.2</Version><VersDate>2013-10</VersDate><Date>${new Date().toISOString().slice(0, 10)}</Date><Time>${new Date().toTimeString().slice(0, 8)}</Time><ProgSystem>ProjectBuilder</ProgSystem><ProgName>ProjectBuilder</ProgName></GAEBInfo>
<Award><DP>${dataType}</DP><AwardInfo><Cur>EUR</Cur><CurLbl>Euro</CurLbl><BidCommPerm>true</BidCommPerm></AwardInfo>
<BoQ ID="ID_BOQ"><BoQInfo><Name>${escapeXml(project.name || "Projekt")}</Name><LblBoQ>${escapeXml(project.description || "Leistungsverzeichnis")}</LblBoQ></BoQInfo><BoQBody>${items}</BoQBody></BoQ>
</Award></GAEB>`;
}

function getTenderUnitPrice(position, priceMode, project) {
    if (priceMode === "list") return position.listUnitPrice;
    return getPositionDiscountedUnitPrice(position, project);
}

function getTenderTotal(position, priceMode, project) {
    if (priceMode === "none") return 0;
    return roundCurrency(getTenderUnitPrice(position, priceMode, project) * position.quantity);
}

function formatTenderMoney(value) {
    return `${new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} EUR`;
}

function formatTenderQuantity(value) {
    return new Intl.NumberFormat("de-DE", { maximumFractionDigits: 3 }).format(value);
}

function escapeXml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&apos;");
}

function buildExcelCommissioningSheet(
    workbook,
    {
        project,
        positions,
        orderedNodes
    }
) {

    const sheet =
        workbook.addWorksheet(
            "Inbetriebnahme",
            {
                pageSetup: {
                    paperSize: 9,
                    orientation: "landscape",
                    fitToPage: true,
                    fitToWidth: 1,
                    fitToHeight: 0,
                    margins: {
                        left: 0.25,
                        right: 0.25,
                        top: 0.35,
                        bottom: 0.35,
                        header: 0.15,
                        footer: 0.15
                    }
                }
            }
        );

    const columns = [
        { key: "location", width: 20 },
        { key: "field", width: 18 },
        { key: "separator", width: 18 },
        { key: "target", width: 28 },
        { key: "ratio", width: 18 },
        { key: "transformerType", width: 16 },
        { key: "meterMark", width: 28 },
        { key: "group", width: 20 },
        { key: "meterType", width: 25 },
        { key: "power", width: 16 },
        { key: "meterValue", width: 20 },
        { key: "clampValue", width: 20 },
        { key: "fuse", width: 16 },
        { key: "modbusId", width: 14 },
        { key: "ipAddress", width: 18 },
        { key: "serialNumber", width: 20 },
        { key: "mac", width: 18 },
        { key: "remark", width: 28 }
    ];

    sheet.columns =
        columns;

    sheet.properties.defaultRowHeight =
        20;

    sheet.mergeCells("A1:C1");
    sheet.mergeCells("A2:C2");
    sheet.mergeCells("D1:N1");
    sheet.mergeCells("D2:E2");
    sheet.mergeCells("F2:N2");
    sheet.mergeCells("D3:E3");
    sheet.mergeCells("F3:H3");
    sheet.mergeCells("I3:J3");
    sheet.mergeCells("K3:L3");
    sheet.mergeCells("I4:J4");
    sheet.mergeCells("K4:L4");
    sheet.mergeCells("O1:R3");

    sheet.getCell("A1").value =
        "Ersteller: ProjectBuilder";
    sheet.getCell("A2").value =
        "Datum: "
        + new Intl.DateTimeFormat("de-DE").format(new Date());
    sheet.getCell("D1").value =
        "Kunden / Projektinformationen";
    sheet.getCell("D2").value =
        "Projekt";
    sheet.getCell("F2").value =
        project.name ?? "";
    sheet.getCell("D3").value =
        "Kunde";
    sheet.getCell("F3").value =
        project.customerName ?? "";
    sheet.getCell("I3").value =
        "Kundennummer";
    sheet.getCell("K3").value =
        project.customerNumber ?? "";
    sheet.getCell("I4").value =
        "Kundenvorgangsnummer";
    sheet.getCell("K4").value =
        project.customerProcessNumber ?? "";
    sheet.getCell("M3").value =
        "Ort";
    sheet.getCell("N3").value =
        project.customerCity ?? "";

    [
        "A1",
        "A2",
        "D1",
        "D2",
        "F2",
        "D3",
        "F3",
        "I3",
        "K3",
        "I4",
        "K4",
        "M3",
        "N3"
    ].forEach(address => {

        const cell =
            sheet.getCell(address);

        cell.font = {
            name: "Arial",
            size:
                address === "D1"
                    ? 16
                    : 10,
            bold:
                [
                    "A1",
                    "A2",
                    "D1",
                    "D2",
                    "D3",
                    "I3",
                    "I4",
                    "M3"
                ].includes(address),
            underline:
                [
                    "A1",
                    "A2",
                    "D1"
                ].includes(address)
        };

        cell.alignment = {
            horizontal:
                address === "D1"
                    ? "center"
                    : "left",
            vertical: "middle",
            wrapText: true
        };

    });

    [
        "D2",
        "D3",
        "I3",
        "M3"
    ].forEach(address => {

        sheet.getCell(address).font = {
            name: "Arial",
            size: 10,
            bold: true,
            color: {
                argb: "FF1F3552"
            }
        };

    });

    for (let rowNumber = 1; rowNumber <= 4; rowNumber += 1) {

        sheet.getRow(rowNumber).height =
            rowNumber === 1
                ? 28
                : 24;

        for (let columnNumber = 1; columnNumber <= 18; columnNumber += 1) {

            sheet.getCell(rowNumber, columnNumber).border = {
                top: {
                    style: "medium",
                    color: {
                        argb: "FF1F1F1F"
                    }
                },
                left: {
                    style: "medium",
                    color: {
                        argb: "FF1F1F1F"
                    }
                },
                bottom: {
                    style: "medium",
                    color: {
                        argb: "FF1F1F1F"
                    }
                },
                right: {
                    style: "medium",
                    color: {
                        argb: "FF1F1F1F"
                    }
                }
            };

        }

    }

    const logoPath =
        path.join(
            publicIconsDirectory,
            "janitza-logo.png"
        );

    if (fs.existsSync(logoPath)) {

        const logoId =
            workbook.addImage({
                buffer:
                    fs.readFileSync(logoPath),
                extension: "png"
            });

        sheet.addImage(
            logoId,
            {
                tl: {
                    col: 14.25,
                    row: 0.25
                },
                ext: {
                    width: 190,
                    height: 69
                }
            }
        );

    }

    sheet.getRow(4).height =
        24;

    const headers = [
        "Einbauort",
        "Feld",
        "BMK Trenner",
        "Name Ziel",
        "Wandlerverhältnis",
        "Wandlertyp",
        "BMK Messgerät und Vorsicherung",
        "Messgruppe (b. Module)",
        "Messgerät Typ",
        "Leistung Messger.",
        "Messwert Messgerät in A",
        "Messwert Stromzange in A",
        "Absicherung",
        "Modbus ID",
        "IP-Adresse",
        "Seriennummer",
        "Mac",
        "Bemerkung"
    ];

    const headerRowNumber =
        5;
    const headerRow =
        sheet.getRow(headerRowNumber);

    headers.forEach((header, index) => {

        headerRow.getCell(index + 1).value =
            header;

    });

    styleExcelHeaderRow(headerRow);
    headerRow.font = {
        name: "Arial",
        size: 9,
        bold: true,
        color: {
            argb: "FFFFFFFF"
        }
    };
    headerRow.alignment = {
        horizontal: "center",
        vertical: "middle",
        wrapText: true,
        shrinkToFit: true
    };
    headerRow.eachCell(cell => {

        cell.border = {
            top: {
                style: "thin",
                color: {
                    argb: "FFFFFFFF"
                }
            },
            left: {
                style: "thin",
                color: {
                    argb: "FFFFFFFF"
                }
            },
            bottom: {
                style: "thin",
                color: {
                    argb: "FFFFFFFF"
                }
            },
            right: {
                style: "thin",
                color: {
                    argb: "FFFFFFFF"
                }
            }
        };

    });
    headerRow.height =
        38;

    const nodesById =
        new Map(
            orderedNodes.map(node => [
                String(node.id),
                node
            ])
        );

    const positionsByNodeId =
        new Map();

    positions.forEach(position => {

        const key =
            String(position.nodeId);

        if (!positionsByNodeId.has(key)) {

            positionsByNodeId.set(
                key,
                []
            );

        }

        positionsByNodeId.get(key).push(position);

    });

    const nodeGroups =
        [];
    const groupsByNodeId =
        new Map();

    positions
        .filter(position =>
            !position.isOptional
            && !position.isAlternative
        )
        .forEach(position => {

            const nodeId =
                String(position.nodeId);

            if (!groupsByNodeId.has(nodeId)) {

                const group = {
                    nodeId,
                    positions: []
                };

                groupsByNodeId.set(
                    nodeId,
                    group
                );
                nodeGroups.push(group);

            }

            groupsByNodeId
                .get(nodeId)
                .positions
                .push(position);

        });

    const commissioningRows =
        nodeGroups.flatMap(group => {

            const node =
                nodesById.get(group.nodeId)
                ?? {};
            const transformerInfo =
                getExcelCommissioningTransformerInfo(
                    group.positions
                );
            const commissioningPositions =
                group.positions.filter(position =>
                    getCommissioningType(position) !== null
                );
            const hasTransformerInfo =
                Boolean(
                    transformerInfo.ratio
                    || transformerInfo.type
                );

            if (
                commissioningPositions.length === 0
                && !hasTransformerInfo
            ) {

                return [];

            }

            const rowPositions =
                commissioningPositions.length > 0
                    ? commissioningPositions
                    : [null];

            if (
                hasTransformerInfo
                && commissioningPositions.length > 0
                && commissioningPositions.every(position =>
                    !canUseExcelCommissioningTransformerInfo(position)
                )
            ) {

                rowPositions.push(null);

            }

            return rowPositions.flatMap(position => {

                const contextPosition =
                    position
                    || group.positions[0]
                    || {};
                const quantity =
                    Number(position?.quantity);
                const repeatCount =
                    position
                    && Number.isInteger(quantity)
                    && quantity > 1
                        ? quantity
                        : 1;
                const useTransformerInfo =
                    !position
                    || canUseExcelCommissioningTransformerInfo(position);

                return Array.from(
                    { length: repeatCount },
                    () => [
                        node.dataCollectionLocation
                        || contextPosition.building
                        || contextPosition.panel
                        || null,
                        contextPosition.field || null,
                        null,
                        contextPosition.meter
                        || node.name
                        || null,
                        useTransformerInfo
                            ? transformerInfo.ratio || null
                            : null,
                        useTransformerInfo
                            ? transformerInfo.type || null
                            : null,
                        null,
                        null,
                        position
                            ? position.manufacturerType
                                || position.positionName
                                || position.articleNumber
                                || null
                            : null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null,
                        null
                    ]
                );

            });

        });

    const rows =
        commissioningRows.length > 0
            ? commissioningRows
            : [Array(headers.length).fill(null)];

    rows.forEach(values => {

        const row =
            sheet.addRow(values);

        row.height =
            24;

        values.forEach((_value, index) => {

            const cell =
                row.getCell(index + 1);

            cell.font = {
                name: "Arial",
                size: 9,
                color: {
                    argb: "FF1F1F1F"
                }
            };
            cell.alignment = {
                horizontal:
                    index < 2
                        ? "left"
                        : "center",
                vertical: "middle",
                wrapText: true,
                shrinkToFit: true
            };
            cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: {
                    argb:
                        index < 2
                            ? "FFE5E5E5"
                            : "FFFFFFFF"
                }
            };
            cell.border = {
                top: {
                    style: "thin",
                    color: {
                        argb: "FF9DA7B2"
                    }
                },
                left: {
                    style: "thin",
                    color: {
                        argb: "FF9DA7B2"
                    }
                },
                bottom: {
                    style: "thin",
                    color: {
                        argb: "FF9DA7B2"
                    }
                },
                right: {
                    style: "thin",
                    color: {
                        argb: "FF9DA7B2"
                    }
                }
            };

        });

    });

    const lastDataRow =
        sheet.rowCount;
    const noteRowNumber =
        lastDataRow + 2;

    sheet.mergeCells(
        noteRowNumber,
        4,
        noteRowNumber,
        18
    );
    sheet.getCell(noteRowNumber, 4).value =
        "Alle relevanten Felder für den Einbau sind zu dokumentieren! "
        + "Nicht relevante Felder können freigelassen werden! "
        + "Die Dokumentation muss vom Kunden unterzeichnet werden!";
    sheet.getCell(noteRowNumber, 4).font = {
        name: "Arial",
        size: 10,
        bold: true,
        color: {
            argb: "FFFF0000"
        }
    };
    sheet.getCell(noteRowNumber, 4).alignment = {
        vertical: "middle",
        wrapText: true
    };
    sheet.getRow(noteRowNumber).height =
        32;

    sheet.autoFilter = {
        from: "A" + headerRowNumber,
        to: "R" + lastDataRow
    };

    sheet.views = [
        {
            state: "frozen",
            ySplit: headerRowNumber,
            xSplit: 2,
            showGridLines: false
        }
    ];

    sheet.pageSetup.printTitlesRow =
        headerRowNumber + ":" + headerRowNumber;
    sheet.pageSetup.printArea =
        "A1:R" + noteRowNumber;

}

function canUseExcelCommissioningTransformerInfo(
    position
) {

    const text =
        [
            position.articleNumber,
            position.manufacturerType,
            position.positionName
        ]
            .filter(Boolean)
            .join(" ");

    return !/umg\s*800/i.test(text)
        && String(position.articleNumber ?? "") !== "5238002";

}

function getExcelCommissioningTransformerInfo(
    positions
) {

    const ratios = [];
    const types = [];

    positions.forEach(position => {

        const text =
            [
                position.positionName,
                position.manufacturerType,
                position.articleNumber,
                position.description
            ]
                .filter(Boolean)
                .join(" ");

        if (
            !text
            || /\bmodul(?:e)?\b/i.test(text)
        ) {

            return;

        }

        const ratioMatches =
            text.match(
                /\b\d+(?:[.,]\d+)?\s*\/\s*\d+(?:[.,]\d+)?\s*(?:mV|V|mA|A)\b/gi
            )
            ?? [];

        ratioMatches.forEach(value => {

            ratios.push(
                value.replace(/\s+/g, "")
            );

        });

        const typeMatch =
            text.match(/\bLP\b/i)
            || text.match(/\bRogowski\b/i)
            || text.match(/\bCT[- ]?(?:AC|DC|\d+)\b/i)
            || text.match(/\bRCM[- ]?[A-Z0-9]+\b/i)
            || text.match(/\b(?:Stromwandler|Wandler)\b/i);

        if (typeMatch?.[0]) {

            types.push(
                typeMatch[0].replace(/\s+/g, " ").trim()
            );

        }

    });

    const ratio =
        [...new Set(ratios)].join(" / ");

    return {
        ratio,
        type:
            ratios.some(value => /\/333mV$/i.test(value))
                ? "Low Power"
                : [...new Set(types)].join(" / ")
    };

}

function buildExcelDataCollectionPlanSheet(
    workbook,
    {
        orderedNodes,
        positions
    }
) {

    const sheet =
        workbook.addWorksheet(
            "Datenerfassungsplan",
            {
                pageSetup: {
                    orientation: "landscape",
                    paperSize: 9,
                    fitToPage: true,
                    fitToWidth: 1,
                    fitToHeight: 0
                }
            }
        );

    sheet.columns = [
        { header: "Variablenname", key: "variableName", width: 24 },
        { header: "Physikalische Größe", key: "physicalQuantity", width: 24 },
        { header: "Standort des Messpunktes", key: "location", width: 44 },
        { header: "Fördergegenstand", key: "fundingObject", width: 18 },
        { header: "Gerätebezeichnung", key: "deviceName", width: 44 },
        { header: "Zuständigkeit", key: "responsibility", width: 24 },
        { header: "Erfassungshäufigkeit", key: "collectionFrequency", width: 22 },
        { header: "Drittmenge", key: "thirdPartyQuantity", width: 14 }
    ];

    styleExcelHeaderRow(
        sheet.getRow(1)
    );

    const positionsByNodeId =
        new Map();

    positions.forEach(position => {

        const nodeId =
            String(position.nodeId);

        if (!positionsByNodeId.has(nodeId)) {

            positionsByNodeId.set(
                nodeId,
                []
            );

        }

        positionsByNodeId.get(nodeId).push(position);

    });

    const meterNodes =
        orderedNodes.filter(node =>
            node.type === "meter"
        );

    meterNodes.forEach(node => {

        const meterPositions =
            positionsByNodeId.get(String(node.id))
            ?? [];

        const deviceCandidates =
            meterPositions
                .map(position =>
                    position.manufacturerType
                    || position.positionName
                    || position.articleNumber
                    || ""
                )
                .filter(Boolean);

        const automaticDeviceDesignation =
            deviceCandidates.find(value => /UMG/i.test(value))
            || deviceCandidates.find(value => /Modul/i.test(value))
            || "";

        sheet.addRow({
            variableName:
                node.name ?? "",
            physicalQuantity:
                node.physicalQuantity || "kWh",
            location:
                node.dataCollectionLocation || node.pathText || "",
            fundingObject:
                node.fundingObject || "Bitte prüfen",
            deviceName:
                node.deviceDesignation || automaticDeviceDesignation,
            responsibility:
                node.responsibility || "Bitte ergänzen",
            collectionFrequency:
                node.collectionFrequency || "Bitte ergänzen",
            thirdPartyQuantity:
                node.thirdPartyQuantity || "Bitte prüfen"
        });

    });

    if (meterNodes.length === 0) {

        sheet.addRow({
            variableName: "Bitte Messpunkt ergänzen",
            physicalQuantity: "kWh",
            location: "Bitte ergänzen",
            fundingObject: "Bitte prüfen",
            deviceName: "Bitte ergänzen",
            responsibility: "Bitte ergänzen",
            collectionFrequency: "Bitte ergänzen",
            thirdPartyQuantity: "Bitte prüfen"
        });

    }

    sheet.autoFilter = {
        from: "A1",
        to: `H${Math.max(sheet.rowCount, 1)}`
    };

    sheet.views = [
        {
            state: "frozen",
            ySplit: 1
        }
    ];

    sheet.pageSetup.printTitlesRow =
        "1:1";

    sheet.pageSetup.printArea =
        `A1:H${Math.max(sheet.rowCount, 1)}`;

    styleExcelWorksheet(sheet);

}

function buildExcelProjectSheet(
    workbook,
    {
        project,
        totals,
        positions,
        orderedNodes
    }
) {

    const sheet =
        workbook.addWorksheet(
            "Projekt",
            {
                pageSetup: {
                    paperSize: 9,
                    orientation: "portrait",
                    fitToPage: true,
                    fitToWidth: 1,
                    fitToHeight: 1
                }
            }
        );

    sheet.columns = [
        {
            width: 28
        },
        {
            width: 42
        },
        {
            width: 18
        },
        {
            width: 22
        }
    ];

    sheet.mergeCells("A1:D1");
    sheet.getCell("A1").value =
        "ProjectBuilder Export";
    sheet.getCell("A1").font = {
        bold: true,
        size: 18,
        color: {
            argb: "FF1F3552"
        }
    };

    [
        [],
        [
            "Projekt",
            project.name ?? ""
        ],
        [
            "Kunde",
            project.customerName ?? ""
        ],
        [
            "Kundennummer",
            project.customerNumber ?? ""
        ],
        [
            "Kundenvorgangsnummer",
            project.customerProcessNumber ?? ""
        ],
        [
            "Ort",
            project.customerCity ?? ""
        ],
        [
            "Beschreibung",
            project.description ?? ""
        ],
        [],
        [
            "Positionen",
            positions.length
        ],
        [
            "Strukturelemente",
            orderedNodes.length
        ],
        [],
        [
            "Listenpreis gesamt",
            roundCurrency(totals.listPrice)
        ],
        [
            "Rabatt gesamt",
            roundCurrency(totals.discount)
        ],
        ...renderProjectDiscountRows(totals),
        [
            "Rabattierter Preis gesamt",
            roundCurrency(totals.discountedPrice)
        ],
        [
            "Optionen / Alternativen gesamt",
            roundCurrency(totals.optionalAlternativeTotal ?? 0)
        ],
        [],
        [
            "Export-Version",
            exportVersion
        ],
        [
            "Exportiert am",
            new Date()
        ]
    ].forEach(row =>
        sheet.addRow(row)
    );

    sheet.eachRow(row => {

        const label =
            row.getCell(1).value;

        if (
            [
                "Listenpreis gesamt",
                "Rabatt gesamt",
                "Projektrabatt",
                "Rabattierter Preis gesamt",
                "Optionen / Alternativen gesamt"
            ].includes(label)
        ) {

            row.getCell(2).numFmt =
                "#,##0.00 €";

        }

        if (label === "Exportiert am") {

            row.getCell(2).numFmt =
                "dd.mm.yyyy hh:mm";

        }

    });

    styleExcelKeyValueSheet(sheet);

}

function buildExcelPrintableStructureSheet(
    workbook,
    exportData,
    imageCache,
    options = {}
) {

    const {
        project,
        totals,
        orderedNodes,
        positions,
        nodeTotals
    } = exportData;

    const includePrices =
        options.includePrices !== false;

    const includeDiscounts =
        includePrices
        && options.includeDiscounts !== false;

    const priceMode =
        options.priceMode === "discounted"
            ? "discounted"
            : "list";

    const columns = [
        {
            header: "Struktur / Position",
            key: "label",
            width: 54
        },
        {
            header: "Menge",
            key: "quantity",
            width: 9
        },
        {
            header: "Artikelnummer",
            key: "articleNumber",
            width: 16
        },
        {
            header: "Hersteller-Typ",
            key: "manufacturerType",
            width: 42
        },
        ...(
            includePrices
                ? [
                    {
                        header: "Einzelpreis",
                        key: "listUnitPrice",
                        width: 26
                    },
                    ...(
                        includeDiscounts
                            ? [
                                {
                                    header: "Rabatt %",
                                    key: "discountPercent",
                                    width: 10
                                },
                                {
                                    header: "Gesamt rabattiert",
                                    key: "discountedTotal",
                                    width: 18
                                }
                            ]
                : [
                    {
                        header: "Gesamtpreis",
                        key: "totalPrice",
                        width: 18
                    }
                ]
                    )
                ]
                : []
        ),
        {
            header: "Icon",
            key: "icon",
            width: excelIconColumnWidth
        }
    ];

    const iconColumnIndex =
        columns.length;

    const sheet =
        workbook.addWorksheet(
            options.sheetName ?? "Druckansicht",
            {
                pageSetup: {
                    paperSize: 9,
                    orientation: "landscape",
                    fitToPage: true,
                    fitToWidth: 1,
                    fitToHeight: 0
                }
            }
        );

    sheet.columns =
        columns;

    sheet.spliceRows(1, 1);
    sheet.mergeCells(
        1,
        1,
        1,
        columns.length
    );
    sheet.getCell("A1").value =
        options.title ?? "Projektstruktur";
    sheet.getCell("A1").font = {
        bold: true,
        size: 18,
        color: {
            argb: "FF1F3552"
        }
    };

    sheet.addRow([
        "Projekt",
        project.name ?? "",
        "",
        "Kunde",
        project.customerName ?? ""
    ]);
    sheet.mergeCells("B2:C2");
    sheet.mergeCells(
        2,
        5,
        2,
        columns.length
    );
    sheet.addRow([
        "Kundennummer",
        project.customerNumber ?? "",
        "",
        "Ort",
        project.customerCity ?? ""
    ]);
    sheet.mergeCells("B3:C3");
    sheet.mergeCells(
        3,
        5,
        3,
        columns.length
    );
    sheet.addRow([
        "Kundenvorgangsnummer",
        project.customerProcessNumber ?? "",
        "",
        "",
        ""
    ]);
    sheet.mergeCells("B4:C4");
    sheet.mergeCells(
        4,
        5,
        4,
        columns.length
    );
    sheet.addRow([]);

    if (includePrices) {

        sheet.addRow(
            includeDiscounts
                ? [
                    "Listenpreis gesamt",
                    roundCurrency(totals.listPrice),
                    "Rabatt gesamt",
                    roundCurrency(totals.discount),
                    "Rabattierter Preis gesamt",
                    roundCurrency(totals.discountedPrice)
                ]
                : [
                    "Gesamtpreis",
                    roundCurrency(
                        priceMode === "discounted"
                            ? totals.discountedPrice
                            : totals.listPrice
                    )
                ]
        );

        if (
            includeDiscounts
            && hasProjectDiscount(totals)
        ) {

            sheet.addRow([
                "Projektrabatt",
                roundCurrency(totals.projectDiscount),
                "",
                "",
                "",
                ""
            ]);

        }

    }

    sheet.addRow([]);

    const headerRow =
        sheet.addRow(
            columns.map(column =>
                column.header
            )
        );

    styleExcelHeaderRow(headerRow);

    const positionsByNodeId =
        groupPositionsByNodeId(
            positions
        );

    const addNodeSubtotal =
        node => {

            if (!includePrices) {

                return;

            }

            const nodeTotal =
                nodeTotals.get(
                    String(node.id)
                );

            const subtotal =
                includeDiscounts
                || priceMode === "discounted"
                    ? nodeTotal?.discountedTotal ?? 0
                    : nodeTotal?.listTotal ?? 0;

            const displayedSubtotal =
                subtotal;

            const subtotalRow =
                sheet.addRow(
                    includeDiscounts
                        ? [
                            `${"  ".repeat(node.depth)}Zwischenpreis ${projectNodeTypeLabels[node.type] ?? node.type}: ${node.name ?? ""}`,
                            "",
                            "",
                            "",
                            "",
                            "",
                            roundCurrency(displayedSubtotal),
                            ""
                        ]
                        : [
                            `${"  ".repeat(node.depth)}Zwischenpreis ${projectNodeTypeLabels[node.type] ?? node.type}: ${node.name ?? ""}`,
                            "",
                            "",
                            "",
                            "",
                            roundCurrency(displayedSubtotal),
                            ""
                        ]
                );

            subtotalRow.font = {
                bold: true,
                color: {
                    argb: "FF1F3552"
                }
            };

            subtotalRow.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: {
                    argb: "FFF5F8FC"
                }
            };

            subtotalRow.getCell(
                includeDiscounts ? 7 : 6
            ).numFmt =
                "#,##0.00 €";

        };

    const openNodes =
        [];

    orderedNodes.forEach(node => {

        while (
            openNodes.length > 0
            &&
            openNodes[openNodes.length - 1].depth
            >=
            node.depth
        ) {

            addNodeSubtotal(
                openNodes.pop()
            );

        }

        const row =
            sheet.addRow([
                `${"  ".repeat(node.depth)}${projectNodeTypeLabels[node.type] ?? node.type}: ${node.name ?? ""}`
            ]);

        row.font = {
            bold: true,
            color: {
                argb: "FF1F3552"
            }
        };

        row.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: {
                argb: "FFEAF1F8"
            }
        };

        (
            positionsByNodeId.get(
                String(node.id)
            )
            ||
            []
        ).forEach(position => {

            const baseLabel =
                position.positionName
                    ? `${position.positionName} - ${position.manufacturerType}`
                    : position.manufacturerType;

            const label =
                getExportPositionLabel(position, baseLabel);

            const positionRow =
                sheet.addRow(
                    [
                        `${"  ".repeat(node.depth + 1)}${label}`,
                        position.quantity,
                        position.articleNumber,
                        position.manufacturerType,
                        ...(
                            includePrices
                                ? [
                                    priceMode === "discounted"
                                        ? getPositionDiscountedUnitPrice(
                                            position,
                                            project
                                        )
                                        : position.listUnitPrice,
                                    includeDiscounts
                                        ? position.discountPercent / 100
                                        : priceMode === "discounted"
                                            ? getPositionDiscountedTotal(
                                                position,
                                                project
                                            )
                                            : position.listTotal,
                                    ...(
                                        includeDiscounts
                                            ? [
                                                getPositionDiscountedTotal(
                                                    position,
                                                    project
                                                )
                                            ]
                                            : []
                                    )
                                ]
                                : []
                        ),
                        ""
                    ]
                );

            positionRow.height =
                position.icon
                    ? 38
                    : 18;

            if (position.isOptional || position.isAlternative) {

                positionRow.font = {
                    italic: true,
                    color: {
                        argb: "FF9A6700"
                    }
                };

            }

            if (includePrices) {

                positionRow.getCell(5).numFmt =
                    "#,##0.00 €";

                if (includeDiscounts) {

                    positionRow.getCell(6).numFmt =
                        "0.00%";
                    positionRow.getCell(7).numFmt =
                        "#,##0.00 €";

                } else {

                    positionRow.getCell(6).numFmt =
                        "#,##0.00 €";

                }

            }

            addExcelIcon(
                workbook,
                sheet,
                imageCache,
                position.icon,
                iconColumnIndex,
                positionRow.number,
                {
                    maxWidth: 34,
                    maxHeight: 34
                }
            );

        });

        openNodes.push(node);

    });

    while (openNodes.length > 0) {

        addNodeSubtotal(
            openNodes.pop()
        );

    }

    if (includePrices) {

        sheet.getCell("B5").numFmt =
            "#,##0.00 €";

        if (includeDiscounts) {

            sheet.getCell("D5").numFmt =
                "#,##0.00 €";
            sheet.getCell("F5").numFmt =
                "#,##0.00 €";

            if (hasProjectDiscount(totals)) {

                sheet.getCell("B6").numFmt =
                    "#,##0.00 €";

            }

        }

    }

    sheet.views = [
        {
            state: "frozen",
            ySplit: headerRow.number
        }
    ];

    sheet.pageSetup.printTitlesRow =
        `${headerRow.number}:${headerRow.number}`;
    sheet.pageSetup.printArea =
        `A1:${getExcelColumnName(columns.length)}${sheet.lastRow.number}`;

    styleExcelWorksheet(sheet);

    setExcelColumnWidths(
        sheet,
        columns.map(column =>
            column.width
        )
    );

}

function getExportPositionLabel(
    position,
    baseLabel
) {

    const markers = [
        position.isOptional
            ? "OPTIONAL"
            : "",
        position.isAlternative
            ? "ALTERNATIV"
            : ""
    ].filter(Boolean);

    return markers.length > 0
        ? `[${markers.join(" / ")}] ${baseLabel}`
        : baseLabel;

}

function buildExcelCommercialSummarySheet(
    workbook,
    exportData,
    imageCache
) {

    const {
        project,
        totals,
        positions
    } = exportData;

    const sheet =
        workbook.addWorksheet(
            "Kaufmännisch",
            {
                pageSetup: {
                    paperSize: 9,
                    orientation: "landscape",
                    fitToPage: true,
                    fitToWidth: 1,
                    fitToHeight: 0
                }
            }
        );

    const columns = [
        {
            header: "Artikelnummer",
            key: "articleNumber",
            width: 16
        },
        {
            header: "Hersteller-Typ",
            key: "manufacturerType",
            width: 44
        },
        {
            header: "Hersteller",
            key: "manufacturerName",
            width: 26
        },
        {
            header: "Menge gesamt",
            key: "quantity",
            width: 14
        },
        {
            header: "Einheit",
            key: "unit",
            width: 10
        },
        {
            header: "Listenpreis/Stk.",
            key: "listUnitPrice",
            width: 16
        },
        {
            header: "Rabattgruppe(n)",
            key: "discountGroups",
            width: 15
        },
        {
            header: "Ø Rabatt %",
            key: "averageDiscount",
            width: 12
        },
        {
            header: "Preis rabattiert/Stk.",
            key: "discountedUnitPrice",
            width: 18
        },
        {
            header: "Gesamt Liste",
            key: "listTotal",
            width: 16
        },
        {
            header: "Rabattbetrag",
            key: "discountTotal",
            width: 16
        },
        {
            header: "Gesamt rabattiert",
            key: "discountedTotal",
            width: 18
        },
        {
            header: "Vorkommen",
            key: "occurrences",
            width: 12
        },
        {
            header: "Icon",
            key: "icon",
            width: excelIconColumnWidth
        }
    ];

    sheet.columns =
        columns.map(column => ({
            key: column.key,
            width: column.width
        }));

    sheet.mergeCells(
        1,
        1,
        1,
        columns.length
    );
    sheet.getCell("A1").value =
        "Kaufmännische Übersicht";
    sheet.getCell("A1").font = {
        bold: true,
        size: 18,
        color: {
            argb: "FF1F3552"
        }
    };

    sheet.addRow([
        "Projekt",
        project.name ?? "",
        "",
        "Kunde",
        project.customerName ?? ""
    ]);
    sheet.mergeCells("B2:C2");
    sheet.mergeCells(
        2,
        5,
        2,
        columns.length
    );
    sheet.addRow([
        "Kundennummer",
        project.customerNumber ?? "",
        "",
        "Ort",
        project.customerCity ?? ""
    ]);
    sheet.mergeCells("B3:C3");
    sheet.mergeCells(
        3,
        5,
        3,
        columns.length
    );
    sheet.addRow([
        "Kundenvorgangsnummer",
        project.customerProcessNumber ?? "",
        "",
        "",
        ""
    ]);
    sheet.mergeCells("B4:C4");
    sheet.mergeCells(
        4,
        5,
        4,
        columns.length
    );
    sheet.addRow([]);
    const totalsRow =
        sheet.addRow([
            "Listenpreis gesamt",
            roundCurrency(totals.listPrice),
            "Rabatt gesamt",
            roundCurrency(totals.discount),
            "Rabattierter Preis gesamt",
            "",
            "",
            roundCurrency(totals.discountedPrice)
        ]);
    sheet.mergeCells(
        totalsRow.number,
        5,
        totalsRow.number,
        7
    );

    if (hasProjectDiscount(totals)) {

        sheet.addRow([
            "Projektrabatt",
            roundCurrency(totals.projectDiscount),
            "",
            "",
            "",
            ""
        ]);

    }

    sheet.addRow([]);

    const headerRow =
        sheet.addRow(
            columns.map(column =>
                column.header
            )
        );

    styleExcelHeaderRow(
        headerRow
    );

    getCommercialSummaries(positions)
        .forEach(summary => {

            const row =
                sheet.addRow(summary);

            row.getCell("icon").value =
                null;

            row.height =
                summary.icon
                    ? 38
                    : 18;

            row.getCell("averageDiscount").numFmt =
                "0.00%";

            [
                "listUnitPrice",
                "discountedUnitPrice",
                "listTotal",
                "discountTotal",
                "discountedTotal"
            ].forEach(key => {

                row.getCell(key).numFmt =
                    "#,##0.00 €";

            });

            addExcelIcon(
                workbook,
                sheet,
                imageCache,
                summary.icon,
                14,
                row.number,
                {
                    maxWidth: 34,
                    maxHeight: 34
                }
            );

        });

    sheet.autoFilter = {
        from: `A${headerRow.number}`,
        to: `N${Math.max(sheet.rowCount, 1)}`
    };

    sheet.views = [
        {
            state: "frozen",
            ySplit: headerRow.number
        }
    ];

    [
        "B5",
        "D5",
        "H5",
        "B6"
    ].forEach(cellAddress => {

        const cell =
            sheet.getCell(cellAddress);

        if (typeof cell.value === "number") {

            cell.numFmt =
                "#,##0.00 €";

        }

    });

    styleExcelWorksheet(sheet);

    totalsRow.getCell(5).alignment = {
        vertical: "middle",
        shrinkToFit: false
    };

    setExcelColumnWidths(
        sheet,
        [
            16,
            44,
            26,
            14,
            10,
            16,
            15,
            12,
            18,
            16,
            16,
            18,
            12,
            excelIconColumnWidth
        ]
    );

}

function buildExcelPositionsSheet(
    workbook,
    positions,
    imageCache
) {

    const sheet =
        workbook.addWorksheet(
            "Positionen"
        );

    sheet.columns = [
        {
            header: "Pos.",
            key: "position",
            width: 7
        },
        {
            header: "Gebäude",
            key: "building",
            width: 22
        },
        {
            header: "Verteilung",
            key: "panel",
            width: 22
        },
        {
            header: "Feld",
            key: "field",
            width: 18
        },
        {
            header: "Messstelle",
            key: "meter",
            width: 22
        },
        {
            header: "Positionsname",
            key: "positionName",
            width: 24
        },
        {
            header: "Artikelnummer",
            key: "articleNumber",
            width: 14
        },
        {
            header: "Hersteller-Typ",
            key: "manufacturerType",
            width: 34
        },
        {
            header: "Hersteller",
            key: "manufacturerName",
            width: 20
        },
        {
            header: "Menge",
            key: "quantity",
            width: 10
        },
        {
            header: "Einheit",
            key: "unit",
            width: 10
        },
        {
            header: "Listenpreis",
            key: "listUnitPrice",
            width: 14
        },
        {
            header: "Rabattgruppe",
            key: "discountGroup",
            width: 12
        },
        {
            header: "Rabatt %",
            key: "discountPercent",
            width: 10
        },
        {
            header: "Preis rabattiert",
            key: "discountedUnitPrice",
            width: 16
        },
        {
            header: "Gesamt Liste",
            key: "listTotal",
            width: 14
        },
        {
            header: "Rabattbetrag",
            key: "discountTotal",
            width: 14
        },
        {
            header: "Gesamt rabattiert",
            key: "discountedTotal",
            width: 16
        },
        {
            header: "Icon",
            key: "icon",
            width: excelIconColumnWidth
        },
        {
            header: "Beschreibung",
            key: "description",
            width: 55
        },
        {
            header: "Optional",
            key: "isOptional",
            width: 12
        },
        {
            header: "Alternativ",
            key: "isAlternative",
            width: 12
        },
        {
            header: "ProjektNodeId",
            key: "nodeId",
            width: 14
        },
        {
            header: "PositionId",
            key: "id",
            width: 12
        }
    ];

    styleExcelHeaderRow(
        sheet.getRow(1)
    );

    positions.forEach((position, index) => {

        const row =
            sheet.addRow({
                position:
                    index + 1,
                ...position,
                isOptional:
                    position.isOptional ? "Ja" : "Nein",
                isAlternative:
                    position.isAlternative ? "Ja" : "Nein",
                discountPercent:
                    position.discountPercent / 100,
                icon:
                    ""
            });

        row.height =
            position.icon
                ? 38
                : 18;

        [
            "listUnitPrice",
            "discountedUnitPrice",
            "listTotal",
            "discountTotal",
            "discountedTotal"
        ].forEach(key => {

            row.getCell(key).numFmt =
                "#,##0.00 €";

        });

        row.getCell("discountPercent").numFmt =
            "0.00%";

        addExcelIcon(
            workbook,
            sheet,
            imageCache,
            position.icon,
            19,
            row.number,
            {
                maxWidth: 34,
                maxHeight: 34
            }
        );

    });

    sheet.autoFilter = {
        from: "A1",
        to: `X${Math.max(sheet.rowCount, 1)}`
    };

    sheet.views = [
        {
            state: "frozen",
            ySplit: 1
        }
    ];

    styleExcelWorksheet(sheet);

    setExcelColumnWidths(
        sheet,
        [
            7,
            22,
            22,
            18,
            22,
            24,
            14,
            34,
            20,
            10,
            10,
            14,
            12,
            10,
            16,
            14,
            14,
            16,
            excelIconColumnWidth,
            55,
            12,
            12,
            14,
            12
        ]
    );

}

function buildExcelStructureSheet(
    workbook,
    orderedNodes
) {

    const sheet =
        workbook.addWorksheet(
            "Struktur"
        );

    sheet.columns = [
        {
            header: "NodeId",
            key: "id",
            width: 10
        },
        {
            header: "ParentId",
            key: "parentId",
            width: 10
        },
        {
            header: "Typ",
            key: "type",
            width: 14
        },
        {
            header: "Typ Label",
            key: "typeLabel",
            width: 16
        },
        {
            header: "Name",
            key: "name",
            width: 28
        },
        {
            header: "Ebene",
            key: "depth",
            width: 8
        },
        {
            header: "Pfad",
            key: "path",
            width: 70
        },
        {
            header: "Sortierung",
            key: "sortOrder",
            width: 10
        }
    ];

    styleExcelHeaderRow(
        sheet.getRow(1)
    );

    orderedNodes.forEach(node => {

        sheet.addRow({
            id:
                node.id,
            parentId:
                node.parentId ?? "",
            type:
                node.type,
            typeLabel:
                projectNodeTypeLabels[node.type] ?? node.type,
            name:
                node.name ?? "",
            depth:
                node.depth,
            path:
                node.pathText,
            sortOrder:
                node.sortOrder ?? ""
        });

    });

    sheet.autoFilter = {
        from: "A1",
        to: `H${Math.max(sheet.rowCount, 1)}`
    };

    sheet.views = [
        {
            state: "frozen",
            ySplit: 1
        }
    ];

    styleExcelWorksheet(sheet);

}

function buildExcelImportSheet(
    workbook,
    {
        project,
        nodes,
        positions
    }
) {

    const sheet =
        workbook.addWorksheet(
            "Importdaten"
        );

    sheet.columns = [
        {
            header: "Feld",
            key: "field",
            width: 22
        },
        {
            header: "Wert",
            key: "value",
            width: 120
        }
    ];

    styleExcelHeaderRow(
        sheet.getRow(1)
    );

    const payload = {
        exportVersion,
        project: {
            id:
                project.id,
            customerId:
                project.customerId,
            name:
                project.name ?? "",
            description:
                project.description ?? "",
            projectDiscount:
                project.projectDiscount ?? 0
        },
        nodes:
            nodes.map(node => ({
                id:
                    node.id,
                parentId:
                    node.parentId,
                type:
                    node.type,
                name:
                    node.name ?? "",
                sortOrder:
                    node.sortOrder ?? 0,
                physicalQuantity:
                    node.physicalQuantity ?? "kWh",
                deviceDesignation:
                    node.deviceDesignation ?? "",
                dataCollectionLocation:
                    node.dataCollectionLocation ?? "",
                fundingObject:
                    node.fundingObject ?? "",
                responsibility:
                    node.responsibility ?? "",
                collectionFrequency:
                    node.collectionFrequency ?? "",
                thirdPartyQuantity:
                    node.thirdPartyQuantity ?? "",
                overviewColor:
                    node.overviewColor ?? ""
            })),
        positions:
            positions.map(position => ({
                id:
                    position.id,
                nodeId:
                    position.nodeId,
                articleNumber:
                    position.articleNumber,
                quantity:
                    position.quantity,
                positionName:
                    position.positionName,
                sortOrder:
                    position.sortOrder ?? 0,
                isOptional:
                    Boolean(position.isOptional),
                isAlternative:
                    Boolean(position.isAlternative),
                specialDiscount:
                    position.specialDiscount ?? null,
                specialPrice:
                    position.specialPrice ?? null
            }))
    };

    [
        [
            "exportVersion",
            exportVersion
        ],
        [
            "projectId",
            project.id
        ],
        [
            "projectName",
            project.name ?? ""
        ],
        [
            "payloadJson",
            JSON.stringify(payload)
        ]
    ].forEach(([field, value]) =>
        sheet.addRow({
            field,
            value
        })
    );

    styleExcelWorksheet(sheet);

}

function getCommercialSummaries(
    positions
) {

    const summaryByArticleNumber =
        new Map();

    positions.forEach(position => {

        const key =
            String(position.articleNumber);

        if (!summaryByArticleNumber.has(key)) {

            summaryByArticleNumber.set(
                key,
                {
                    articleNumber:
                        position.articleNumber,
                    manufacturerType:
                        position.manufacturerType,
                    manufacturerName:
                        position.manufacturerName,
                    quantity:
                        0,
                    unit:
                        position.unit,
                    listUnitPrice:
                        "",
                    discountGroups:
                        "",
                    averageDiscount:
                        0,
                    discountedUnitPrice:
                        0,
                    listTotal:
                        0,
                    discountTotal:
                        0,
                    discountedTotal:
                        0,
                    occurrences:
                        0,
                    firstNodeOrder:
                        Number.POSITIVE_INFINITY,
                    firstPositionOrder:
                        Number.POSITIVE_INFINITY,
                    icon:
                        position.icon,
                    discountGroupSet:
                        new Set(),
                    listUnitPriceSet:
                        new Set()
                }
            );

        }

        const summary =
            summaryByArticleNumber.get(key);

        summary.quantity +=
            position.quantity;
        summary.listTotal +=
            position.listTotal;
        summary.discountTotal +=
            position.discountTotal;
        summary.discountedTotal +=
            position.discountedTotal;
        summary.occurrences +=
            1;
        summary.firstNodeOrder =
            Math.min(
                summary.firstNodeOrder,
                Number.isFinite(position.nodeOrder)
                    ? position.nodeOrder
                    : Number.POSITIVE_INFINITY
            );
        summary.firstPositionOrder =
            Math.min(
                summary.firstPositionOrder,
                Number.isFinite(position.positionOrder)
                    ? position.positionOrder
                    : Number.POSITIVE_INFINITY
            );

        if (position.discountGroup) {

            summary.discountGroupSet.add(
                position.discountGroup
            );

        }

        summary.listUnitPriceSet.add(
            position.listUnitPrice
        );

    });

    return Array.from(
        summaryByArticleNumber.values()
    )
        .sort((first, second) =>
            compareCommercialSummaries(
                first,
                second
            )
        )
        .map(summary => {

            summary.averageDiscount =
                summary.listTotal > 0
                    ? summary.discountTotal / summary.listTotal
                    : 0;

            summary.discountedUnitPrice =
                summary.quantity > 0
                    ? roundCurrency(summary.discountedTotal / summary.quantity)
                    : 0;

            summary.listUnitPrice =
                formatDistinctNumbers(
                    summary.listUnitPriceSet
                );

            summary.discountGroups =
                Array.from(
                    summary.discountGroupSet
                ).join(", ");

            delete summary.discountGroupSet;
            delete summary.listUnitPriceSet;

            return summary;

        });

}

function groupPositionsByNodeId(
    positions
) {

    const positionsByNodeId =
        new Map();

    positions.forEach(position => {

        const key =
            String(position.nodeId);

        if (!positionsByNodeId.has(key)) {

            positionsByNodeId.set(
                key,
                []
            );

        }

        positionsByNodeId
            .get(key)
            .push(position);

    });

    return positionsByNodeId;

}

function calculateExportNodeTotals(
    nodes,
    positions,
    projectDiscountPercent = 0
) {

    const project = {
        projectDiscount: projectDiscountPercent
    };

    const positionsByNodeId =
        groupPositionsByNodeId(
            positions
        );

    const childrenByParentId =
        new Map();

    nodes.forEach(node => {

        const parentId =
            node.parentId === null
            ||
            node.parentId === undefined
                ? "root"
                : String(node.parentId);

        if (!childrenByParentId.has(parentId)) {

            childrenByParentId.set(
                parentId,
                []
            );

        }

        childrenByParentId
            .get(parentId)
            .push(node);

    });

    const totalsByNodeId =
        new Map();

    const calculateNodeTotal =
        node => {

            const ownTotal =
                (
                    positionsByNodeId.get(
                        String(node.id)
                    )
                    ||
                    []
                ).filter(position =>
                    !position.isOptional
                    &&
                    !position.isAlternative
                ).reduce(
                    (total, position) => ({
                        listTotal:
                            total.listTotal
                            +
                            position.listTotal,
                        discountedTotal:
                            total.discountedTotal
                            +
                            getPositionDiscountedTotal(
                                position,
                                project
                            )
                    }),
                    {
                        listTotal: 0,
                        discountedTotal: 0
                    }
                );

            const total =
                (
                    childrenByParentId.get(
                        String(node.id)
                    )
                    ||
                    []
                ).reduce(
                    (sum, child) => {

                        const childTotal =
                            calculateNodeTotal(child);

                        return {
                            listTotal:
                                sum.listTotal
                                +
                                childTotal.listTotal,
                            discountedTotal:
                                sum.discountedTotal
                                +
                                childTotal.discountedTotal
                        };

                    },
                    ownTotal
                );

            const roundedTotal = {
                listTotal:
                    roundCurrency(total.listTotal),
                discountedTotal:
                    roundCurrency(total.discountedTotal)
            };

            totalsByNodeId.set(
                String(node.id),
                roundedTotal
            );

            return roundedTotal;

        };

    (
        childrenByParentId.get("root")
        ||
        []
    ).forEach(calculateNodeTotal);

    return totalsByNodeId;

}

function compareCommercialSummaries(
    first,
    second
) {

    const firstPositionOrder =
        Number.isFinite(first.firstPositionOrder)
            ? first.firstPositionOrder
            : Number.POSITIVE_INFINITY;

    const secondPositionOrder =
        Number.isFinite(second.firstPositionOrder)
            ? second.firstPositionOrder
            : Number.POSITIVE_INFINITY;

    if (firstPositionOrder !== secondPositionOrder) {

        return firstPositionOrder - secondPositionOrder;

    }

    const firstNodeOrder =
        Number.isFinite(first.firstNodeOrder)
            ? first.firstNodeOrder
            : Number.POSITIVE_INFINITY;

    const secondNodeOrder =
        Number.isFinite(second.firstNodeOrder)
            ? second.firstNodeOrder
            : Number.POSITIVE_INFINITY;

    if (firstNodeOrder !== secondNodeOrder) {

        return firstNodeOrder - secondNodeOrder;

    }

    const firstDiscountGroupIndex =
        getCommercialDiscountGroupSortIndex(
            first.discountGroupSet
            ||
            first.discountGroups
        );

    const secondDiscountGroupIndex =
        getCommercialDiscountGroupSortIndex(
            second.discountGroupSet
            ||
            second.discountGroups
        );

    if (
        firstDiscountGroupIndex
        !==
        secondDiscountGroupIndex
    ) {

        return firstDiscountGroupIndex - secondDiscountGroupIndex;

    }

    return String(first.articleNumber).localeCompare(
        String(second.articleNumber),
        "de",
        {
            numeric: true
        }
    );

}

function getCommercialDiscountGroupSortIndex(
    discountGroups
) {

    const normalizedDiscountGroups =
        Array.from(
            discountGroups instanceof Set
                ? discountGroups
                : String(discountGroups ?? "")
                    .split(",")
        )
            .map(normalizeDiscountGroup)
            .filter(Boolean);

    const matchingIndexes =
        normalizedDiscountGroups
            .map(discountGroup =>
                commercialDiscountGroupOrder.indexOf(
                    discountGroup
                )
            )
            .filter(index =>
                index !== -1
            );

    if (matchingIndexes.length === 0) {

        return commercialDiscountGroupOrder.length;

    }

    return Math.min(
        ...matchingIndexes
    );

}

function normalizeDiscountGroup(
    value
) {

    const match =
        String(value ?? "")
            .toUpperCase()
            .replace(/\s+/g, "")
            .match(/^PG\d+$/);

    return match?.[0] ?? "";

}

function addExcelIcon(
    workbook,
    sheet,
    imageCache,
    iconName,
    columnNumber,
    rowNumber,
    {
        maxWidth = 34,
        maxHeight = 34
    } = {}
) {

    if (!iconName) {

        return;

    }

    const iconPath =
        path.join(
            publicIconsDirectory,
            iconName
        );

    if (!fs.existsSync(iconPath)) {

        return;

    }

    const iconCell =
        sheet.getRow(rowNumber)
            .getCell(columnNumber);

    iconCell.value =
        null;

    iconCell.alignment = {
        vertical: "middle",
        horizontal: "center"
    };

    if (!imageCache.has(iconName)) {

        imageCache.set(
            iconName,
            {
                size:
                    getImageDisplaySize(
                        iconPath,
                        maxWidth,
                        maxHeight
                    )
            }
        );

    }

    const extension =
        getExcelImageExtension(
            iconName
        );

    if (!extension) {

        return;

    }

    const cachedImage =
        imageCache.get(iconName);

    const imageId =
        workbook.addImage({
            buffer:
                fs.readFileSync(iconPath),
            extension
        });

    const columnWidthPixels =
        getExcelColumnWidthPixels(
            sheet.getColumn(columnNumber).width
        );

    const rowHeightPixels =
        getExcelRowHeightPixels(
            sheet.getRow(rowNumber).height
        );

    const columnOffset =
        clampExcelImageOffset(
            (
                Math.max(
                    0,
                    (columnWidthPixels - cachedImage.size.width) / 2
                )
                /
                columnWidthPixels
            )
            +
            excelIconAnchorCorrection.column
        );

    const rowOffset =
        clampExcelImageOffset(
            (
                Math.max(
                    0,
                    (rowHeightPixels - cachedImage.size.height) / 2
                )
                /
                rowHeightPixels
            )
            +
            excelIconAnchorCorrection.row
        );

    sheet.addImage(
        imageId,
        {
            tl: {
                col:
                    columnNumber - 1 + columnOffset,
                row:
                    rowNumber - 1 + rowOffset
            },
            ext: {
                width:
                    cachedImage.size.width,
                height:
                    cachedImage.size.height
            }
        }
    );

}

function clampExcelImageOffset(
    offset
) {

    return Math.min(
        0.9,
        Math.max(
            0,
            offset
        )
    );

}

function getExcelColumnWidthPixels(
    width
) {

    return Math.max(
        1,
        Math.round(((Number(width) || 8) * 7) + 5)
    );

}

function getExcelRowHeightPixels(
    height
) {

    return Math.max(
        1,
        Math.round((Number(height) || 15) * 96 / 72)
    );

}

function getExcelImageExtension(
    iconName
) {

    const extension =
        path.extname(iconName)
            .replace(".", "")
            .toLowerCase();

    if (
        extension === "jpg"
        ||
        extension === "jpeg"
        ||
        extension === "jsp"
    ) {

        return "jpeg";

    }

    if (
        extension === "png"
        ||
        extension === "gif"
    ) {

        return extension;

    }

    return "";

}

function getImageDisplaySize(
    imagePath,
    maxWidth,
    maxHeight
) {

    const dimensions =
        getImageDimensions(
            imagePath
        );

    if (!dimensions) {

        return {
            width:
                maxWidth,
            height:
                maxHeight
        };

    }

    const scale =
        Math.min(
            maxWidth / dimensions.width,
            maxHeight / dimensions.height,
            1
        );

    return {
        width:
            Math.max(
                1,
                Math.round(dimensions.width * scale)
            ),
        height:
            Math.max(
                1,
                Math.round(dimensions.height * scale)
            )
    };

}

function getImageDimensions(
    imagePath
) {

    const buffer =
        fs.readFileSync(
            imagePath
        );

    if (isPngBuffer(buffer)) {

        return {
            width:
                buffer.readUInt32BE(16),
            height:
                buffer.readUInt32BE(20)
        };

    }

    if (isJpegBuffer(buffer)) {

        return getJpegDimensions(
            buffer
        );

    }

    return null;

}

function isPngBuffer(
    buffer
) {

    return buffer.length >= 24
        &&
        buffer.toString("ascii", 1, 4) === "PNG";

}

function isJpegBuffer(
    buffer
) {

    return buffer.length >= 4
        &&
        buffer[0] === 0xff
        &&
        buffer[1] === 0xd8;

}

function getJpegDimensions(
    buffer
) {

    let offset =
        2;

    while (offset < buffer.length) {

        if (buffer[offset] !== 0xff) {

            return null;

        }

        const marker =
            buffer[offset + 1];

        const length =
            buffer.readUInt16BE(
                offset + 2
            );

        if (
            marker >= 0xc0
            &&
            marker <= 0xc3
        ) {

            return {
                width:
                    buffer.readUInt16BE(offset + 7),
                height:
                    buffer.readUInt16BE(offset + 5)
            };

        }

        offset +=
            2
            +
            length;

    }

        return null;

}

function styleExcelHeaderRow(
    row
) {

    row.font = {
        bold: true,
        color: {
            argb: "FFFFFFFF"
        }
    };

    row.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
            argb: "FF1F3552"
        }
    };

    row.alignment = {
        vertical: "middle",
        wrapText: true
    };

    row.height =
        24;

}

function styleExcelKeyValueSheet(
    sheet
) {

    sheet.eachRow(row => {

        row.getCell(1).font = {
            bold: true
        };

    });

    styleExcelWorksheet(sheet);

}

function styleExcelWorksheet(
    sheet
) {

    sheet.eachRow(row => {

        row.eachCell(cell => {

            const isHeaderCell =
                cell.fill?.fgColor?.argb
                ===
                "FF1F3552";

            cell.alignment = {
                vertical: "middle",
                wrapText:
                    isHeaderCell,
                shrinkToFit:
                    !isHeaderCell
            };

            cell.border = {
                top: {
                    style: "thin",
                    color: {
                        argb: "FFE5EAF0"
                    }
                },
                left: {
                    style: "thin",
                    color: {
                        argb: "FFE5EAF0"
                    }
                },
                bottom: {
                    style: "thin",
                    color: {
                        argb: "FFE5EAF0"
                    }
                },
                right: {
                    style: "thin",
                    color: {
                        argb: "FFE5EAF0"
                    }
                }
            };

        });

    });

}

function setExcelColumnWidths(
    sheet,
    widths
) {

    widths.forEach((width, index) => {

        sheet.getColumn(index + 1).width =
            width;

    });

}

function buildProjectSheet(
    {
        project,
        totals,
        positions,
        orderedNodes
    }
) {

    const rows = [
        [
            "ProjectBuilder Export"
        ],
        [],
        [
            "Projekt",
            project.name ?? ""
        ],
        [
            "Kunde",
            project.customerName ?? ""
        ],
        [
            "Kundennummer",
            project.customerNumber ?? ""
        ],
        [
            "Kundenvorgangsnummer",
            project.customerProcessNumber ?? ""
        ],
        [
            "Ort",
            project.customerCity ?? ""
        ],
        [
            "Beschreibung",
            project.description ?? ""
        ],
        [],
        [
            "Positionen",
            positions.length
        ],
        [
            "Strukturelemente",
            orderedNodes.length
        ],
        [],
        [
            "Listenpreis gesamt",
            roundCurrency(totals.listPrice)
        ],
        [
            "Rabatt gesamt",
            roundCurrency(totals.discount)
        ],
        ...renderProjectDiscountRows(totals),
        [
            "Rabattierter Preis gesamt",
            roundCurrency(totals.discountedPrice)
        ],
        [],
        [
            "Export-Version",
            exportVersion
        ],
        [
            "Exportiert am",
            new Date()
        ]
    ];

    const sheet =
        XLSX.utils.aoa_to_sheet(
            rows
        );

    const headerRowIndex =
        rows.findIndex(row =>
            row[0] === "Struktur / Position"
        )
        +
        1;

    sheet["!merges"] = [
        {
            s: {
                r: 0,
                c: 0
            },
            e: {
                r: 0,
                c: 3
            }
        }
    ];

    sheet["!cols"] = [
        {
            wch: 32
        },
        {
            wch: 42
        },
        {
            wch: 16
        },
        {
            wch: 16
        }
    ];

    setNumberFormats(
        sheet,
        [
            "B13",
            "B14",
            "B15"
        ],
        "#,##0.00 €"
    );

    setNumberFormats(
        sheet,
        [
            "B18"
        ],
        "dd.mm.yyyy hh:mm"
    );

    return sheet;

}

function buildPositionsSheet(
    positions
) {

    const headers = [
        "Pos.",
        "Gebäude",
        "Verteilung",
        "Feld",
        "Messstelle",
        "Positionsname",
        "Artikelnummer",
        "Hersteller-Typ",
        "Hersteller",
        "Menge",
        "Einheit",
        "Listenpreis",
        "Rabattgruppe",
        "Rabatt %",
        "Preis rabattiert",
        "Gesamt Liste",
        "Rabattbetrag",
        "Gesamt rabattiert",
        "Icon",
        "Beschreibung",
        "ProjektNodeId",
        "PositionId"
    ];

    const rows = [
        headers,
        ...positions.map((position, index) => [
            index + 1,
            position.building,
            position.panel,
            position.field,
            position.meter,
            position.positionName,
            position.articleNumber,
            position.manufacturerType,
            position.manufacturerName,
            position.quantity,
            position.unit,
            position.listUnitPrice,
            position.discountGroup,
            position.discountPercent / 100,
            position.discountedUnitPrice,
            position.listTotal,
            position.discountTotal,
            position.discountedTotal,
            position.icon,
            position.description,
            position.nodeId,
            position.id
        ])
    ];

    const sheet =
        XLSX.utils.aoa_to_sheet(
            rows
        );

    sheet["!cols"] = [
        {
            wch: 7
        },
        {
            wch: 22
        },
        {
            wch: 22
        },
        {
            wch: 18
        },
        {
            wch: 22
        },
        {
            wch: 24
        },
        {
            wch: 26
        },
        {
            wch: 28
        },
        {
            wch: 20
        },
        {
            wch: 10
        },
        {
            wch: 10
        },
        {
            wch: 14
        },
        {
            wch: 12
        },
        {
            wch: 10
        },
        {
            wch: 16
        },
        {
            wch: 14
        },
        {
            wch: 14
        },
        {
            wch: 16
        },
        {
            wch: 18
        },
        {
            wch: 55
        },
        {
            wch: 14
        },
        {
            wch: 12
        }
    ];

    sheet["!autofilter"] = {
        ref:
            `A1:V${Math.max(positions.length + 1, 1)}`
    };

    sheet["!freeze"] = {
        xSplit: 0,
        ySplit: 1
    };

    for (
        let rowIndex = 2;
        rowIndex <= positions.length + 1;
        rowIndex++
    ) {

        [
            "L",
            "O",
            "P",
            "Q",
            "R"
        ].forEach(column =>
            setNumberFormat(
                sheet,
                `${column}${rowIndex}`,
                "#,##0.00 €"
            )
        );

        setNumberFormat(
            sheet,
            `N${rowIndex}`,
            "0.00%"
        );

    }

    addIconLinks(
        sheet,
        "S",
        2,
        positions.length + 1
    );

    return sheet;

}

function buildPrintableStructureSheet(
    {
        project,
        totals,
        orderedNodes,
        positions
    },
    options = {}
) {

    const includePrices =
        options.includePrices !== false;

    const includeDiscounts =
        includePrices
        && options.includeDiscounts !== false;

    const priceMode =
        options.priceMode === "discounted"
            ? "discounted"
            : "list";

    const headers = [
        "Struktur / Position",
        "Menge",
        "Artikelnummer",
        "Hersteller-Typ",
        ...(
            includePrices
                ? [
                    "Einzelpreis",
                    includeDiscounts
                        ? "Rabatt %"
                        : "Gesamtpreis",
                    ...(
                        includeDiscounts
                            ? [
                                "Gesamt rabattiert"
                            ]
                            : []
                    )
                ]
                : []
        ),
        "Icon"
    ];

    const columnCount =
        headers.length;

    const positionsByNodeId =
        new Map();

    positions.forEach(position => {

        const key =
            String(position.nodeId);

        if (!positionsByNodeId.has(key)) {

            positionsByNodeId.set(
                key,
                []
            );

        }

        positionsByNodeId
            .get(key)
            .push(position);

    });

    const rows = [
        [
            options.sheetTitle ?? "Projektstruktur"
        ],
        [
            "Projekt",
            project.name ?? "",
            "",
            "Kunde",
            project.customerName ?? ""
        ],
        [
            "Kundennummer",
            project.customerNumber ?? "",
            "",
            "Ort",
            project.customerCity ?? ""
        ],
        [
            "Kundenvorgangsnummer",
            project.customerProcessNumber ?? "",
            "",
            "",
            ""
        ],
        [],
        ...(
            includePrices
                ? [
                    includeDiscounts
                        ? [
                            "Listenpreis gesamt",
                            roundCurrency(totals.listPrice),
                            "Rabatt gesamt",
                            roundCurrency(totals.discount),
                            "Rabattierter Preis gesamt",
                            roundCurrency(totals.discountedPrice)
                        ]
                        : [
                            "Gesamtpreis",
                            roundCurrency(
                                priceMode === "discounted"
                                    ? totals.discountedPrice
                                    : totals.listPrice
                            )
                        ]
                ]
                : []
        ),
        ...(
            includeDiscounts
            && hasProjectDiscount(totals)
                ? [
                    [
                        "Projektrabatt",
                        roundCurrency(totals.projectDiscount),
                        "",
                        "",
                        "",
                        ""
                    ]
                ]
                : []
        ),
        [],
        headers
    ];

    orderedNodes.forEach(node => {

        rows.push([
            `${"  ".repeat(node.depth)}${projectNodeTypeLabels[node.type] ?? node.type}: ${node.name ?? ""}`,
            ...Array(columnCount - 1).fill("")
        ]);

        (
            positionsByNodeId.get(
                String(node.id)
            )
            ||
            []
        ).forEach(position => {

            const baseLabel =
                position.positionName
                    ? `${position.positionName} - ${position.manufacturerType}`
                    : position.manufacturerType;

            const label =
                getExportPositionLabel(position, baseLabel);

            rows.push([
                `${"  ".repeat(node.depth + 1)}${label}`,
                position.quantity,
                position.articleNumber,
                position.manufacturerType,
                ...(
                    includePrices
                        ? [
                            priceMode === "discounted"
                                ? getPositionDiscountedUnitPrice(
                                    position,
                                    project
                                )
                                : position.listUnitPrice,
                            includeDiscounts
                                ? position.discountPercent / 100
                                : priceMode === "discounted"
                                    ? getPositionDiscountedTotal(
                                        position,
                                        project
                                    )
                                    : position.listTotal,
                            ...(
                                includeDiscounts
                                    ? [
                                        getPositionDiscountedTotal(
                                            position,
                                            project
                                        )
                                    ]
                                    : []
                            )
                        ]
                        : []
                ),
                position.icon
            ]);

        });

    });

    const sheet =
        XLSX.utils.aoa_to_sheet(
            rows
        );

    const headerRowIndex =
        rows.findIndex(row =>
            row[0] === headers[0]
        )
        +
        1;

    sheet["!merges"] = [
        {
            s: {
                r: 0,
                c: 0
            },
            e: {
                r: 0,
                c: columnCount - 1
            }
        }
    ];

    sheet["!cols"] = [
        {
            wch: 46
        },
        {
            wch: 10
        },
        {
            wch: 14
        },
        {
            wch: 30
        },
        ...(
            includePrices
                ? [
                    {
                        wch: 14
                    },
                    {
                        wch: includeDiscounts ? 10 : 16
                    },
                    ...(
                        includeDiscounts
                            ? [
                                {
                                    wch: 18
                                }
                            ]
                            : []
                    )
                ]
                : []
        ),
        {
            wch: 18
        }
    ];

    sheet["!margins"] = {
        left: 0.4,
        right: 0.4,
        top: 0.6,
        bottom: 0.6,
        header: 0.2,
        footer: 0.2
    };

    sheet["!autofilter"] = {
        ref:
            `A${headerRowIndex}:${getExcelColumnName(columnCount)}${Math.max(rows.length, headerRowIndex)}`
    };

    if (includePrices) {

        const totalsRowIndex =
            rows.findIndex(row =>
                row[0] === "Listenpreis gesamt"
                || row[0] === "Gesamtpreis"
            )
            +
            1;

        setNumberFormat(
            sheet,
            `B${totalsRowIndex}`,
            "#,##0.00 €"
        );

        if (includeDiscounts) {

            setNumberFormats(
                sheet,
                [
                    `D${totalsRowIndex}`,
                    `F${totalsRowIndex}`
                ],
                "#,##0.00 €"
            );

        }

    }

    for (
        let rowIndex = headerRowIndex + 1;
        rowIndex <= rows.length;
        rowIndex++
    ) {

        if (includePrices) {

            setNumberFormat(
                sheet,
                `E${rowIndex}`,
                "#,##0.00 €"
            );

            if (includeDiscounts) {

                setNumberFormat(
                    sheet,
                    `F${rowIndex}`,
                    "0.00%"
                );

                setNumberFormat(
                    sheet,
                    `G${rowIndex}`,
                    "#,##0.00 €"
                );

            } else {

                setNumberFormat(
                    sheet,
                    `F${rowIndex}`,
                    "#,##0.00 €"
                );

            }

        }

    }

    addIconLinks(
        sheet,
        getExcelColumnName(columnCount),
        headerRowIndex + 1,
        rows.length
    );

    return sheet;

}

function buildCommercialSummarySheet(
    exportData
) {

    const {
        project,
        totals,
        positions
    } = exportData;

    const summaryByArticleNumber =
        new Map();

    positions.forEach(position => {

        const key =
            String(position.articleNumber);

        if (!summaryByArticleNumber.has(key)) {

            summaryByArticleNumber.set(
                key,
                {
                    articleNumber:
                        position.articleNumber,
                    manufacturerType:
                        position.manufacturerType,
                    manufacturerName:
                        position.manufacturerName,
                    unit:
                        position.unit,
                    icon:
                        position.icon,
                    quantity:
                        0,
                    listTotal:
                        0,
                    discountTotal:
                        0,
                    discountedTotal:
                        0,
                    occurrences:
                        0,
                    firstNodeOrder:
                        Number.POSITIVE_INFINITY,
                    firstPositionOrder:
                        Number.POSITIVE_INFINITY,
                    discountGroups:
                        new Set(),
                    listUnitPrices:
                        new Set()
                }
            );

        }

        const summary =
            summaryByArticleNumber.get(key);

        summary.quantity +=
            position.quantity;

        summary.listTotal +=
            position.listTotal;

        summary.discountTotal +=
            position.discountTotal;

        summary.discountedTotal +=
            position.discountedTotal;

        summary.occurrences +=
            1;
        summary.firstNodeOrder =
            Math.min(
                summary.firstNodeOrder,
                Number.isFinite(position.nodeOrder)
                    ? position.nodeOrder
                    : Number.POSITIVE_INFINITY
            );
        summary.firstPositionOrder =
            Math.min(
                summary.firstPositionOrder,
                Number.isFinite(position.positionOrder)
                    ? position.positionOrder
                    : Number.POSITIVE_INFINITY
            );

        if (position.discountGroup) {

            summary.discountGroups.add(
                position.discountGroup
            );

        }

        summary.listUnitPrices.add(
            position.listUnitPrice
        );

    });

    const summaries =
        Array.from(
            summaryByArticleNumber.values()
        )
            .sort((first, second) =>
                compareCommercialSummaries(
                    first,
                    second
                )
            );

    const rows = [
        [
            "Kaufmännische Übersicht"
        ],
        [
            "Projekt",
            project.name ?? "",
            "",
            "Kunde",
            project.customerName ?? ""
        ],
        [
            "Kundennummer",
            project.customerNumber ?? "",
            "",
            "Ort",
            project.customerCity ?? ""
        ],
        [
            "Kundenvorgangsnummer",
            project.customerProcessNumber ?? "",
            "",
            "",
            ""
        ],
        [],
        [
            "Listenpreis gesamt",
            roundCurrency(totals.listPrice),
            "Rabatt gesamt",
            roundCurrency(totals.discount),
            "Rabattierter Preis gesamt",
            "",
            "",
            roundCurrency(totals.discountedPrice)
        ],
        ...(
            hasProjectDiscount(totals)
                ? [
                    [
                        "Projektrabatt",
                        roundCurrency(totals.projectDiscount),
                        "",
                        "",
                        "",
                        ""
                    ]
                ]
                : []
        ),
        [],
        [
            "Artikelnummer",
            "Hersteller-Typ",
            "Hersteller",
            "Menge gesamt",
            "Einheit",
            "Listenpreis/Stk.",
            "Rabattgruppe(n)",
            "Ø Rabatt %",
            "Preis rabattiert/Stk.",
            "Gesamt Liste",
            "Rabattbetrag",
            "Gesamt rabattiert",
            "Vorkommen",
            "Icon"
        ],
        ...summaries.map(summary => {

            const averageDiscount =
                summary.listTotal > 0
                    ? summary.discountTotal / summary.listTotal
                    : 0;

            const discountedUnitPrice =
                summary.quantity > 0
                    ? summary.discountedTotal / summary.quantity
                    : 0;

            return [
                summary.articleNumber,
                summary.manufacturerType,
                summary.manufacturerName,
                summary.quantity,
                summary.unit,
                formatDistinctNumbers(
                    summary.listUnitPrices
                ),
                Array.from(
                    summary.discountGroups
                ).join(", "),
                averageDiscount,
                roundCurrency(discountedUnitPrice),
                roundCurrency(summary.listTotal),
                roundCurrency(summary.discountTotal),
                roundCurrency(summary.discountedTotal),
                summary.occurrences,
                summary.icon
            ];

        })
    ];

    const sheet =
        XLSX.utils.aoa_to_sheet(
            rows
        );

    const headerRowNumber =
        rows.findIndex(row =>
            row[0] === "Artikelnummer"
        )
        +
        1;

    const totalsRowNumber =
        rows.findIndex(row =>
            row[0] === "Listenpreis gesamt"
        )
        +
        1;

    sheet["!merges"] = [
        {
            s: {
                r: 0,
                c: 0
            },
            e: {
                r: 0,
                c: 13
            }
        },
        {
            s: {
                r: totalsRowNumber - 1,
                c: 4
            },
            e: {
                r: totalsRowNumber - 1,
                c: 6
            }
        }
    ];

    sheet["!cols"] = [
        {
            wch: 16
        },
        {
            wch: 34
        },
        {
            wch: 26
        },
        {
            wch: 13
        },
        {
            wch: 10
        },
        {
            wch: 18
        },
        {
            wch: 16
        },
        {
            wch: 12
        },
        {
            wch: 20
        },
        {
            wch: 16
        },
        {
            wch: 16
        },
        {
            wch: 18
        },
        {
            wch: 12
        },
        {
            wch: 18
        }
    ];

    sheet["!autofilter"] = {
        ref:
            `A${headerRowNumber}:N${Math.max(rows.length, 1)}`
    };

    sheet["!freeze"] = {
        xSplit: 0,
        ySplit: headerRowNumber
    };

    [
        `B${totalsRowNumber}`,
        `D${totalsRowNumber}`,
        `H${totalsRowNumber}`,
        ...(hasProjectDiscount(totals) ? [`B${totalsRowNumber + 1}`] : [])
    ].forEach(cellAddress => {

        if (typeof sheet[cellAddress]?.v === "number") {

            setNumberFormat(
                sheet,
                cellAddress,
                "#,##0.00 €"
            );

        }

    });

    for (
        let rowIndex = headerRowNumber + 1;
        rowIndex <= rows.length;
        rowIndex++
    ) {

        setNumberFormat(
            sheet,
            `H${rowIndex}`,
            "0.00%"
        );

        [
            "I",
            "J",
            "K",
            "L"
        ].forEach(column =>
            setNumberFormat(
                sheet,
                `${column}${rowIndex}`,
                "#,##0.00 €"
            )
        );

    }

    addIconLinks(
        sheet,
        "N",
        headerRowNumber + 1,
        rows.length
    );

    return sheet;

}

function buildStructureSheet(
    orderedNodes
) {

    const rows = [
        [
            "NodeId",
            "ParentId",
            "Typ",
            "Typ Label",
            "Name",
            "Ebene",
            "Pfad",
            "Sortierung"
        ],
        ...orderedNodes.map(node => [
            node.id,
            node.parentId ?? "",
            node.type,
            projectNodeTypeLabels[node.type] ?? node.type,
            node.name ?? "",
            node.depth,
            node.pathText,
            node.sortOrder ?? ""
        ])
    ];

    const sheet =
        XLSX.utils.aoa_to_sheet(
            rows
        );

    sheet["!cols"] = [
        {
            wch: 10
        },
        {
            wch: 10
        },
        {
            wch: 14
        },
        {
            wch: 16
        },
        {
            wch: 28
        },
        {
            wch: 8
        },
        {
            wch: 70
        },
        {
            wch: 10
        }
    ];

    sheet["!autofilter"] = {
        ref:
            `A1:H${Math.max(orderedNodes.length + 1, 1)}`
    };

    sheet["!freeze"] = {
        xSplit: 0,
        ySplit: 1
    };

    return sheet;

}

function buildImportSheet(
    {
        project,
        nodes,
        positions
    }
) {

    const payload = {
        exportVersion,
        project: {
            id:
                project.id,
            customerId:
                project.customerId,
            name:
                project.name ?? "",
            description:
                project.description ?? ""
        },
        nodes:
            nodes.map(node => ({
                id:
                    node.id,
                parentId:
                    node.parentId,
                type:
                    node.type,
                name:
                    node.name ?? "",
                sortOrder:
                    node.sortOrder ?? 0
            })),
        positions:
            positions.map(position => ({
                id:
                    position.id,
                nodeId:
                    position.nodeId,
                articleNumber:
                    position.articleNumber,
                quantity:
                    position.quantity,
                positionName:
                    position.positionName,
                sortOrder:
                    position.sortOrder ?? 0,
                specialDiscount:
                    position.specialDiscount ?? null,
                specialPrice:
                    position.specialPrice ?? null
            }))
    };

    const rows = [
        [
            "Feld",
            "Wert"
        ],
        [
            "exportVersion",
            exportVersion
        ],
        [
            "projectId",
            project.id
        ],
        [
            "projectName",
            project.name ?? ""
        ],
        [
            "payloadJson",
            JSON.stringify(payload)
        ]
    ];

    const sheet =
        XLSX.utils.aoa_to_sheet(
            rows
        );

    sheet["!cols"] = [
        {
            wch: 22
        },
        {
            wch: 120
        }
    ];

    return sheet;

}

function compareSortOrder(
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

    return firstSortOrder - secondSortOrder;

}

function getListPrice(
    article = {}
) {

    const price =
        Number(article.listPrice);

    return Number.isFinite(price)
        ? price
        : 0;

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

function getPositionDiscountedUnitPrice(
    position,
    project = {}
) {

    const specialPrice =
        getSpecialPrice(position?.specialPrice);

    if (specialPrice !== null) {

        return roundCurrency(specialPrice);

    }

    const projectDiscountFactor =
        1 - (normalizeDiscountPercent(project?.projectDiscount) / 100);

    return roundCurrency(
        Number(position?.discountedUnitPrice || 0)
        *
        projectDiscountFactor
    );

}

function getPositionDiscountedTotal(
    position,
    project = {}
) {

    return roundCurrency(
        getPositionDiscountedUnitPrice(position, project)
        *
        (Number(position?.quantity) || 1)
    );

}

function getDiscountPercent(
    discountGroup,
    customer = {},
    specialDiscount = null
) {

    if (
        specialDiscount !== null
        && specialDiscount !== undefined
        && String(specialDiscount).trim() !== ""
    ) {

        return normalizeDiscountPercent(
            String(specialDiscount).replace(",", ".")
        );

    }

    const normalizedDiscountGroup =
        String(discountGroup ?? "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "");

    const discountKey =
        normalizedDiscountGroup.match(/^pg\d+$/)
            ? normalizedDiscountGroup
            : `pg${normalizedDiscountGroup.match(/\d+/)?.[0] ?? ""}`;

    const discount =
        Number(customer?.[discountKey]);

    return Number.isFinite(discount)
        ? Math.min(
            Math.max(discount, 0),
            100
        )
        : 0;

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

function hasProjectDiscount(
    totals
) {

    return roundCurrency(
        totals?.projectDiscount ?? 0
    ) > 0;

}

function getExcelColumnName(
    columnNumber
) {

    let columnName = "";
    let remainingNumber =
        columnNumber;

    while (remainingNumber > 0) {

        const remainder =
            (remainingNumber - 1) % 26;

        columnName =
            String.fromCharCode(65 + remainder)
            +
            columnName;

        remainingNumber =
            Math.floor(
                (remainingNumber - 1) / 26
            );

    }

    return columnName;

}

function renderProjectDiscountRows(
    totals
) {

    if (!hasProjectDiscount(totals)) {

        return [];

    }

    return [
        [
            "Projektrabatt",
            roundCurrency(totals.projectDiscount)
        ]
    ];

}

function getExportIconName(
    article = {}
) {

    if (
        isDlArticle(
            article
        )
    ) {

        return "dl.png";

    }

    if (
        isCtArticle(
            article
        )
    ) {

        return "ct-.png";

    }

    if (
        isGridVisArticle(
            article
        )
    ) {

        return "gridvis-light.png";

    }

    if (
        isRio3Article(
            article
        )
    ) {

        return "rio3.png";

    }

    if (
        isRd96Article(
            article
        )
    ) {

        return "rd96.png";

    }

    const primaryText =
        normalizeExportSearchText(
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

    const primaryRule =
        exportArticleIconRules.find(rule =>
            rule.keywords.some(keyword =>
                primaryText.includes(
                    normalizeExportSearchText(
                        keyword
                    )
                )
            )
        );

    if (primaryRule) {

        return primaryRule.icon;

    }

    return "";

}

function replaceProjectPayload(projectId, payload, options = {}) {
    const transaction = database.projects.transaction(() => {
        const existing = database.projects.prepare("SELECT * FROM projects WHERE id = ?").get(projectId);
        if (!existing) throw new Error("Projekt nicht gefunden.");

        const oldNodeIds = database.projects.prepare(
            "SELECT id FROM projectNodes WHERE projectId = ?"
        ).all(projectId).map(node => node.id);
        if (oldNodeIds.length > 0) {
            database.projects.prepare(`
                DELETE FROM projectNodeLabels
                WHERE projectNodeId IN (${oldNodeIds.map(() => "?").join(",")})
            `).run(...oldNodeIds);
            database.projects.prepare(`
                DELETE FROM projectNodeLabelHidden
                WHERE projectNodeId IN (${oldNodeIds.map(() => "?").join(",")})
            `).run(...oldNodeIds);
            database.projects.prepare(`
                DELETE FROM projectNodeLabelSettings
                WHERE projectNodeId IN (${oldNodeIds.map(() => "?").join(",")})
            `).run(...oldNodeIds);
            database.projects.prepare(`
                DELETE FROM projectArticleLabels
                WHERE projectNodeArticleId IN (
                    SELECT id FROM projectNodeArticles
                    WHERE projectNodeId IN (${oldNodeIds.map(() => "?").join(",")})
                )
            `).run(...oldNodeIds);
            database.projects.prepare(`
                DELETE FROM projectArticleLabelHidden
                WHERE projectNodeArticleId IN (
                    SELECT id FROM projectNodeArticles
                    WHERE projectNodeId IN (${oldNodeIds.map(() => "?").join(",")})
                )
            `).run(...oldNodeIds);
            database.projects.prepare(`
                DELETE FROM projectArticleLabelSettings
                WHERE projectNodeArticleId IN (
                    SELECT id FROM projectNodeArticles
                    WHERE projectNodeId IN (${oldNodeIds.map(() => "?").join(",")})
                )
            `).run(...oldNodeIds);
            database.projects.prepare(`
                DELETE FROM projectNodeArticles
                WHERE projectNodeId IN (${oldNodeIds.map(() => "?").join(",")})
            `).run(...oldNodeIds);
        }
        database.projects.prepare("DELETE FROM projectNodes WHERE projectId = ?").run(projectId);

        const customerId = getImportCustomerId(payload.project);
        database.projects.prepare(`
            UPDATE projects SET customerId = ?, name = ?, description = ?, projectDiscount = ?, searchAllArticleData = ?, overviewColors = ?,
                customerProcessNumber = ?, salesforceCaseId = ?, salesforceOpportunityId = ?, salesforceQuoteId = ?, salesforceSyncedAt = ?
            WHERE id = ?
        `).run(
            customerId,
            payload.project.name ?? "Importiertes Projekt",
            payload.project.description ?? "",
            payload.project.projectDiscount ?? 0,
            payload.project.searchAllArticleData === undefined
                ? 1
                : payload.project.searchAllArticleData
                    ? 1
                    : 0,
            typeof payload.project.overviewColors === "string"
                ? payload.project.overviewColors
                : JSON.stringify(payload.project.overviewColors ?? {}),
            normalizeCustomerProcessNumber(
                options.customerProcessNumber
                    ?? payload.project.customerProcessNumber
                    ?? existing.customerProcessNumber
            ),
            normalizeSalesforceRecordId(
                options.salesforceCaseId
                    ?? payload.project.salesforceCaseId
                    ?? existing.salesforceCaseId
            ),
            options.opportunityId ?? payload.project.salesforceOpportunityId ?? existing.salesforceOpportunityId,
            payload.project.salesforceQuoteId ?? existing.salesforceQuoteId,
            new Date().toISOString(),
            projectId
        );

        const insertNode = database.projects.prepare(`
            INSERT INTO projectNodes (
                projectId, parentId, type, name, sortOrder, physicalQuantity,
                deviceDesignation, dataCollectionLocation, fundingObject,
                responsibility, collectionFrequency, thirdPartyQuantity, overviewColor
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const insertPosition = database.projects.prepare(`
            INSERT INTO projectNodeArticles (
                projectNodeId, articleNumber, quantity, positionName,
                sortOrder, isOptional, isAlternative, specialDiscount, specialPrice
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const oldToNewNodeId = new Map();
        const oldToNewArticleId = new Map();
        for (const node of getNodesInImportOrder(payload.nodes)) {
            const parentId = node.parentId == null ? null : oldToNewNodeId.get(String(node.parentId)) ?? null;
            const result = insertNode.run(
                projectId, parentId, node.type, node.name ?? "", Number(node.sortOrder) || 0,
                node.physicalQuantity ?? "kWh", node.deviceDesignation ?? "",
                node.dataCollectionLocation ?? "", node.fundingObject ?? "",
                node.responsibility ?? "", node.collectionFrequency ?? "",
                node.thirdPartyQuantity ?? "", node.overviewColor ?? ""
            );
            oldToNewNodeId.set(String(node.id), result.lastInsertRowid);
        }
        const insertLabel = database.projects.prepare(`
            INSERT INTO projectNodeLabels (projectNodeId, text, color, side, sortOrder)
            VALUES (?, ?, ?, ?, ?)
        `);
        const oldToNewNodeLabelId = new Map();
        for (const [index, label] of (payload.labels ?? payload.nodeLabels ?? []).entries()) {
            const nodeId = oldToNewNodeId.get(String(label.nodeId ?? label.projectNodeId));
            if (!nodeId || !String(label.text ?? "").trim()) continue;
            const labelResult = insertLabel.run(
                nodeId,
                String(label.text).trim().slice(0, 80),
                /^#[0-9a-f]{6}$/i.test(String(label.color ?? "")) ? String(label.color).toLowerCase() : "#2f6fb4",
                label.side === "right" ? "right" : "left",
                Number.isFinite(Number(label.sortOrder)) ? Math.max(0, Number(label.sortOrder)) : index
            );
            if (label.id != null) {
                oldToNewNodeLabelId.set(String(label.id), labelResult.lastInsertRowid);
            }
        }
        const insertLabelSetting = database.projects.prepare(`
            INSERT INTO projectNodeLabelSettings
                (projectNodeId, inheritToChildren, inheritFromParent)
            VALUES (?, ?, ?)
            ON CONFLICT(projectNodeId) DO UPDATE SET
                inheritToChildren = excluded.inheritToChildren,
                inheritFromParent = excluded.inheritFromParent
        `);
        (payload.nodeLabelSettings ?? []).forEach(setting => {
            const nodeId = oldToNewNodeId.get(String(setting.nodeId ?? setting.projectNodeId));
            if (nodeId) {
                insertLabelSetting.run(
                    nodeId,
                    setting.inheritToChildren === false ? 0 : 1,
                    setting.inheritFromParent === false ? 0 : 1
                );
            }
        });
        const insertHiddenLabel = database.projects.prepare(`
            INSERT OR IGNORE INTO projectNodeLabelHidden
                (projectNodeId, sourceProjectNodeLabelId)
            VALUES (?, ?)
        `);
        (payload.nodeLabelHidden ?? []).forEach(item => {
            const nodeId = oldToNewNodeId.get(String(item.nodeId ?? item.projectNodeId));
            const sourceLabelId = oldToNewNodeLabelId.get(String(item.sourceLabelId ?? item.sourceProjectNodeLabelId));
            if (nodeId && sourceLabelId) {
                insertHiddenLabel.run(nodeId, sourceLabelId);
            }
        });
        for (const position of payload.positions.slice().sort(compareSortOrder)) {
            const nodeId = oldToNewNodeId.get(String(position.nodeId));
            if (!nodeId) throw new Error("Position konnte keiner importierten Strukturposition zugeordnet werden.");
            const result = insertPosition.run(
                nodeId, String(position.articleNumber ?? "").trim(), Number(position.quantity) || 1,
                position.positionName || null, Number(position.sortOrder) || 0,
                position.isOptional ? 1 : 0, position.isAlternative ? 1 : 0,
                position.specialDiscount ?? null,
                position.specialPrice ?? null
            );
            oldToNewArticleId.set(String(position.id), result.lastInsertRowid);
        }
        const insertArticleLabel = database.projects.prepare(`
            INSERT INTO projectArticleLabels
                (projectNodeArticleId, text, color, side, sortOrder)
            VALUES (?, ?, ?, ?, ?)
        `);
        for (const [index, label] of (payload.articleLabels ?? []).entries()) {
            const articleId = oldToNewArticleId.get(String(label.articleId ?? label.projectNodeArticleId));
            if (!articleId || !String(label.text ?? "").trim()) continue;
            insertArticleLabel.run(
                articleId,
                String(label.text).trim().slice(0, 80),
                /^#[0-9a-f]{6}$/i.test(String(label.color ?? "")) ? String(label.color).toLowerCase() : "#2f6fb4",
                label.side === "right" ? "right" : "left",
                Number.isFinite(Number(label.sortOrder)) ? Math.max(0, Number(label.sortOrder)) : index
            );
        }
        const insertArticleLabelSetting = database.projects.prepare(`
            INSERT INTO projectArticleLabelSettings
                (projectNodeArticleId, inheritFromParent)
            VALUES (?, ?)
            ON CONFLICT(projectNodeArticleId) DO UPDATE SET
                inheritFromParent = excluded.inheritFromParent
        `);
        (payload.articleLabelSettings ?? []).forEach(setting => {
            const articleId = oldToNewArticleId.get(String(setting.articleId ?? setting.projectNodeArticleId));
            if (articleId) {
                insertArticleLabelSetting.run(
                    articleId,
                    setting.inheritFromParent === false ? 0 : 1
                );
            }
        });
        const insertHiddenArticleLabel = database.projects.prepare(`
            INSERT OR IGNORE INTO projectArticleLabelHidden
                (projectNodeArticleId, sourceProjectNodeLabelId)
            VALUES (?, ?)
        `);
        (payload.articleLabelHidden ?? []).forEach(item => {
            const articleId = oldToNewArticleId.get(String(item.articleId ?? item.projectNodeArticleId));
            const sourceLabelId = oldToNewNodeLabelId.get(String(item.sourceLabelId ?? item.sourceProjectNodeLabelId));
            if (articleId && sourceLabelId) {
                insertHiddenArticleLabel.run(articleId, sourceLabelId);
            }
        });

        const customerSalesforceId = payload.project.customerSalesforceId;
        if (customerSalesforceId) {
            database.projects.prepare(`
                INSERT INTO projectSalesforceLinks (projectId, customerSalesforceId, opportunityId, quoteId, syncedAt)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(projectId, customerSalesforceId) DO UPDATE SET
                    opportunityId = excluded.opportunityId, quoteId = excluded.quoteId,
                    syncedAt = excluded.syncedAt
            `).run(projectId, customerSalesforceId, options.opportunityId,
                payload.project.salesforceQuoteId ?? null, new Date().toISOString());
        }
        return database.projects.prepare("SELECT * FROM projects WHERE id = ?").get(projectId);
    });
    return transaction();
}

function parseProjectJson(input) {
    try {
        return JSON.parse(Buffer.from(input).toString("utf8"));
    } catch {
        throw new Error("Die Projektdatei enthält kein gültiges JSON.");
    }
}

async function loadSalesforceProjectImportData(opportunityId) {
    const [downloaded, opportunity] = await Promise.all([
        salesforce.downloadOpportunityProjectFile(opportunityId, { optional: true }),
        salesforce.getOpportunityForProjectImport(opportunityId)
    ]);
    if (!opportunity) {
        throw new Error("Die Salesforce-Opportunity wurde nicht gefunden.");
    }

    const importWithoutProjectFile = !downloaded;
    const payload = importWithoutProjectFile
        ? buildSalesforceOpportunityImportPayload(opportunity)
        : parseProjectJson(downloaded.data);
    return {
        payload,
        opportunity,
        modifiedAt: downloaded?.modifiedAt ?? null,
        importWithoutProjectFile
    };
}

async function ensureSalesforceImportCustomer(project) {
    if (!project?.customerSalesforceId) return;
    const existing = database.customers.prepare(`
        SELECT id FROM customers WHERE salesforceId = ? OR customerNumber = ? LIMIT 1
    `).get(project.customerSalesforceId, project.customerNumber ?? null);
    if (existing) return;
    const customer = await salesforce.getCustomerById(project.customerSalesforceId);
    if (!customer) return;
    const discounts = Object.fromEntries(
        customerDiscountGroupKeys.map(key => [key,
            customer[key] === null || customer[key] === undefined
                || String(customer[key]).trim() === ""
                ? 0
                : customer[key]
        ])
    );
    const result = database.customers.prepare(`
        INSERT INTO customers (customerNumber, name, street, postalCode, city,
            salesforceId, salesforceSyncedAt, salesforceLastModifiedAt,
            ${customerDiscountGroupKeys.join(", ")})
        VALUES (@customerNumber, @name, @street, @postalCode, @city,
            @salesforceId, @salesforceSyncedAt, @salesforceLastModifiedAt,
            ${customerDiscountGroupKeys.map(key => `@${key}`).join(", ")})
    `).run({ ...customer, ...discounts, salesforceSyncedAt: new Date().toISOString() });
    const customerId = Number(result.lastInsertRowid);
    const after = database.customers.prepare(
        "SELECT * FROM customers WHERE id = ?"
    ).get(customerId) ?? {};
    logCustomerDiscountChange({
        customerId,
        source: "project-file-salesforce-import",
        requested: discounts,
        after
    });
}

export function getExportArticleIconDataUri(article = {}) {
    const iconName = getExportIconName(article) || "article.png";
    const iconPath = path.join(publicIconsDirectory, iconName);
    if (!fs.existsSync(iconPath)) return "";
    return `data:image/png;base64,${fs.readFileSync(iconPath).toString("base64")}`;
}

function isDlArticle(
    article = {}
) {

    return String(article.articleNumber ?? "")
        .trim()
        .toLowerCase()
        .startsWith("dl");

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

function isGridVisArticle(
    article = {}
) {

    return normalizeExportSearchText(
        article.manufacturerType
    ).includes("gridvis");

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

function normalizeExportSearchText(
    value
) {

    return String(value ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

}

function roundCurrency(
    value
) {

    return Math.round(
        (Number(value) || 0)
        *
        100
    )
    /
    100;

}

function formatDistinctNumbers(
    values
) {

    const numbers =
        Array.from(values)
        .map(value =>
            roundCurrency(value)
        )
        .sort((first, second) =>
            first - second
        );

    if (numbers.length === 1) {

        return numbers[0];

    }

    return numbers
        .map(value =>
            value.toLocaleString(
                "de-DE",
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }
            )
        )
        .join(" / ");

}

function setNumberFormats(
    sheet,
    cells,
    format
) {

    cells.forEach(cell =>
        setNumberFormat(
            sheet,
            cell,
            format
        )
    );

}

function setNumberFormat(
    sheet,
    cell,
    format
) {

    if (sheet[cell]) {

        sheet[cell].z =
            format;

    }

}

function addIconLinks(
    sheet,
    column,
    startRow,
    endRow
) {

    for (
        let rowIndex = startRow;
        rowIndex <= endRow;
        rowIndex++
    ) {

        const cell =
            sheet[`${column}${rowIndex}`];

        if (
            !cell
            ||
            !cell.v
        ) {

            continue;

        }

        cell.l = {
            Target:
                `http://127.0.0.1:3000/icons/${cell.v}`,
            Tooltip:
                "Icon öffnen"
        };

    }

}

function sanitizeFilename(
    value
) {

    return String(value)
        .replace(/[\\/:*?"<>|]/g, "_")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 120)
        ||
        "Projekt";

}

export default router;
