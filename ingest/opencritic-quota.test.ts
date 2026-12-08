import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { quotaLow, readQuotas } from "./opencritic";

describe("OpenCritic quota guard", () => {
  it("reads RapidAPI quota headers and stops inside the buffer", () => {
    const headers = new Headers({
      "x-ratelimit-requests-limit": "200",
      "x-ratelimit-requests-remaining": "25",
      "x-ratelimit-search-limit": "25",
      "x-ratelimit-search-remaining": "20",
      "x-ratelimit-requests-reset": "3600",
    });
    const quotas = readQuotas(headers);
    assert.equal(quotas.length, 2);
    assert.deepEqual(quotaLow(quotas), { name: "requests", limit: 200, remaining: 25 });
    assert.equal(quotaLow([{ name: "requests", limit: 200, remaining: 120 }]), null);
  });
});
