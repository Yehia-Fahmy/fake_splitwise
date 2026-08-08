import { describe, expect, it } from "vitest";
import { convertCents, parseAmountToCents } from "./currencies";

describe("parseAmountToCents", () => {
  it("parses dollars and cents", () => {
    expect(parseAmountToCents("12.34")).toBe(1234);
    expect(parseAmountToCents("12")).toBe(1200);
    expect(parseAmountToCents("12.3")).toBe(1230);
  });

  it("rejects invalid amounts", () => {
    expect(() => parseAmountToCents("abc")).toThrow();
    expect(() => parseAmountToCents("0")).toThrow();
    expect(() => parseAmountToCents("-5")).toThrow();
  });
});

describe("convertCents", () => {
  const rates = { USD: 1, EUR: 0.5, JPY: 100 };

  it("converts through USD", () => {
    // 100 USD -> EUR at 0.5 => 50 EUR cents? Wait: rate is units per USD
    // 10000 USD cents / 1 * 0.5 = 5000 EUR cents
    expect(convertCents(10000, "USD", "EUR", rates)).toBe(5000);
  });

  it("round-trips same currency", () => {
    expect(convertCents(250, "USD", "USD", rates)).toBe(250);
  });
});
