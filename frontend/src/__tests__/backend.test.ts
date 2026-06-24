import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: () => {},
  revalidateTag: () => {},
}));

import { createJournalEntry, updateBillStatus } from "@/app/actions/finance";
import { submitLeaveRequest, clockInOut } from "@/app/actions/hr";

describe("Amdox ERP Frontend Action Proxy Checks", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  it("verifies createJournalEntry makes correct fetch call", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, entry: { id: "123", ref: "JE-101" } }),
    });

    const result = await createJournalEntry("JE-101", 500, 0, "1000 · Cash", "Test Entry");
    expect(result.success).toBe(true);
    expect(result.entry?.id).toBe("123");
    
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/finance/journal");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
      ref: "JE-101",
      debit: 500,
      credit: 0,
      account: "1000 · Cash",
      memo: "Test Entry"
    });
  });

  it("verifies submitLeaveRequest makes correct fetch call", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, request: { id: "abc", status: "Pending" } }),
    });

    const result = await submitLeaveRequest("Aiko Tanaka", "Medical Leave", "2026-07-01", "2026-07-05");
    expect(result.success).toBe(true);
    expect(result.request?.status).toBe("Pending");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/hr/leave");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
      employeeName: "Aiko Tanaka",
      type: "Medical Leave",
      from: "2026-07-01",
      to: "2026-07-05"
    });
  });

  it("verifies clockInOut makes correct fetch call", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, log: { id: "log-1", clockIn: "09:00" } }),
    });

    const result = await clockInOut("Diego Alvarez", "In");
    expect(result.success).toBe(true);
    expect(result.log?.clockIn).toBe("09:00");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/hr/clock");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
      employeeName: "Diego Alvarez",
      type: "In"
    });
  });
});
