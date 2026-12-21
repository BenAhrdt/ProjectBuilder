import {
    projectFileFormat,
    projectFileSchemaVersion
} from "./projectFile.js";

const GENERAL_NODE_ID = "salesforce-general-position";

export function buildSalesforceOpportunityImportPayload(opportunity) {
    const account = opportunity?.Account ?? {};
    const lineItems = opportunity?.OpportunityLineItems?.records ?? [];
    const positions = lineItems.map((line, index) => {
        const articleNumber = String(line.Product2?.ProductCode ?? "").trim();
        const quantity = Number(line.Quantity);
        return {
            id: line.Id ?? `salesforce-line-${index + 1}`,
            nodeId: GENERAL_NODE_ID,
            articleNumber,
            quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
            positionName: String(line.Product2?.Name ?? articleNumber).trim(),
            sortOrder: index,
            isOptional: false,
            isAlternative: false,
            specialDiscount: null,
            specialPrice: null
        };
    });

    const withoutArticleNumber = positions.filter(position => !position.articleNumber);
    if (withoutArticleNumber.length > 0) {
        throw new Error(
            `${withoutArticleNumber.length} Salesforce-Position(en) enthalten keine Artikelnummer.`
        );
    }
    if (positions.length === 0) {
        throw new Error("Die Opportunity enthält keine importierbaren Artikelpositionen.");
    }

    return {
        format: projectFileFormat,
        schemaVersion: projectFileSchemaVersion,
        exportedAt: new Date().toISOString(),
        project: {
            id: null,
            customerId: null,
            customerNumber: account.ExtID__c ?? "",
            customerSalesforceId: account.Id ?? opportunity?.AccountId ?? null,
            salesforceCaseId: opportunity?.Case__c ?? null,
            name: opportunity?.Name ?? "Importierte Salesforce-Opportunity",
            customerProcessNumber: opportunity?.Case__r?.CaseNumber ?? "",
            description: "",
            projectDiscount: 0,
            searchAllArticleData: true,
            overviewColors: "{}",
            salesforceOpportunityId: opportunity?.Id ?? null,
            salesforceQuoteId: null
        },
        nodes: [{
            id: GENERAL_NODE_ID,
            parentId: null,
            type: "generalPosition",
            name: "Allgemein",
            sortOrder: 0,
            physicalQuantity: "kWh",
            deviceDesignation: "",
            dataCollectionLocation: "",
            fundingObject: "",
            responsibility: "",
            collectionFrequency: "",
            thirdPartyQuantity: "",
            overviewColor: ""
        }],
        positions,
        labels: [],
        articleLabels: [],
        nodeLabelSettings: [],
        nodeLabelHidden: [],
        articleLabelSettings: [],
        articleLabelHidden: []
    };
}
