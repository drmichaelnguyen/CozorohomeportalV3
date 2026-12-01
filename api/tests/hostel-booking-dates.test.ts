import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  classifyHostelGuestStayBucket,
  isHostelShortTermContractCode,
  parseSheetOrIsoDateKey
} from "../src/hostel-booking-dates.js";

describe("parseSheetOrIsoDateKey", () => {
  it("parses dd/mm/yyyy sheet dates", () => {
    assert.equal(parseSheetOrIsoDateKey("15/03/2026"), "2026-03-15");
  });

  it("ignores trailing sheet time suffixes", () => {
    assert.equal(parseSheetOrIsoDateKey("15/03/2026 0:00:00"), "2026-03-15");
    assert.equal(parseSheetOrIsoDateKey("01/12/2025 00:00:00"), "2025-12-01");
  });

  it("accepts ISO stay keys", () => {
    assert.equal(parseSheetOrIsoDateKey("2026-03-15"), "2026-03-15");
  });

  it("rejects impossible month/day values", () => {
    assert.equal(parseSheetOrIsoDateKey("3/15/2026"), "");
  });
});

describe("isHostelShortTermContractCode", () => {
  it("matches SHORTTERM codes case-insensitively", () => {
    assert.equal(isHostelShortTermContractCode("SHORTTERM-abc"), true);
    assert.equal(isHostelShortTermContractCode("shortterm-abc"), true);
    assert.equal(isHostelShortTermContractCode("20260402D70123"), false);
  });
});

describe("classifyHostelGuestStayBucket", () => {
  const today = "2026-12-01";

  it("puts checked-out stays in past", () => {
    assert.equal(
      classifyHostelGuestStayBucket(
        { checkInRaw: "20/11/2026", checkOutRaw: "25/11/2026", activeStay: "1" },
        today
      ),
      "past"
    );
  });

  it("keeps inactive checked-out SHORTTERM rows in past", () => {
    assert.equal(
      classifyHostelGuestStayBucket(
        { checkInRaw: "20/11/2026", checkOutRaw: "25/11/2026", activeStay: "-1" },
        today
      ),
      "past"
    );
  });

  it("lists active in-stay guests as current", () => {
    assert.equal(
      classifyHostelGuestStayBucket(
        { checkInRaw: "28/11/2026", checkOutRaw: "05/12/2026", activeStay: "1" },
        today
      ),
      "current"
    );
  });

  it("does not list removed in-stay guests as current", () => {
    assert.equal(
      classifyHostelGuestStayBucket(
        { checkInRaw: "28/11/2026", checkOutRaw: "05/12/2026", activeStay: "-1" },
        today
      ),
      "other"
    );
  });

  it("parses sheet dates that include a time suffix", () => {
    assert.equal(
      classifyHostelGuestStayBucket(
        { checkInRaw: "20/11/2026 0:00:00", checkOutRaw: "25/11/2026 0:00:00", activeStay: "-1" },
        today
      ),
      "past"
    );
  });
});
