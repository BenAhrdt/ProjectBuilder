import test from "node:test";
import assert from "node:assert/strict";
import { buildSalesforceOpportunityImportPayload } from "../utils/salesforceProjectImport.js";

test("builds a flat Salesforce fallback project under Allgemein", () => {
    const payload = buildSalesforceOpportunityImportPayload({
        Id: "006000000000001AAA",
        Name: "Opportunity ohne Datei",
        AccountId: "001000000000001AAA",
        Account: { Id: "001000000000001AAA", ExtID__c: "10042" },
        Case__c: "500000000000001AAA",
        Case__r: { CaseNumber: "KV-123" },
        OpportunityLineItems: {
            records: [
                { Id: "oli-1", Quantity: 2, Product2: { ProductCode: "123", Name: "UMG" } },
                { Id: "oli-2", Quantity: 1, Product2: { ProductCode: "456", Name: "Wandler" } }
            ]
        }
    });

    assert.equal(payload.project.name, "Opportunity ohne Datei");
    assert.equal(payload.project.customerProcessNumber, "KV-123");
    assert.equal(payload.project.salesforceOpportunityId, "006000000000001AAA");
    assert.deepEqual(payload.nodes.map(node => ({ type: node.type, name: node.name })), [
        { type: "generalPosition", name: "Allgemein" }
    ]);
    assert.deepEqual(payload.positions.map(position => [position.articleNumber, position.quantity, position.nodeId]), [
        ["123", 2, "salesforce-general-position"],
        ["456", 1, "salesforce-general-position"]
    ]);
});

test("rejects Salesforce opportunities without importable article positions", () => {
    assert.throws(
        () => buildSalesforceOpportunityImportPayload({ OpportunityLineItems: { records: [] } }),
        /keine importierbaren Artikelpositionen/
    );
});
