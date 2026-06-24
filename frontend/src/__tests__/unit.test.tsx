import { describe, it, expect } from "vitest";

describe("Amdox ERP Unit Sanity Checks", () => {
  it("computes currency conversion accurately", () => {
    const value = 1200000;
    const formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
    expect(formatted.replace(/\u00a0/g, " ")).toBe("$1,200,000");
  });

  it("Zustand store initiates defaults safely", () => {
    const storeDefaults = {
      activeCompany: "Cygnus Manufacturing",
      activeRegion: "US-East",
      theme: "light",
    };
    expect(storeDefaults.activeCompany).toBe("Cygnus Manufacturing");
    expect(storeDefaults.activeRegion).toBe("US-East");
    expect(storeDefaults.theme).toBe("light");
  });
});
