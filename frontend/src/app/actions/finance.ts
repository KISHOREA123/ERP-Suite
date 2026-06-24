"use server";

import { revalidatePath } from "next/cache";

const BACKEND_URL = process.env.BACKEND_API_URL || "http://localhost:3001";

export async function createJournalEntry(
  ref: string,
  debit: number,
  credit: number,
  account: string,
  memo: string,
) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/finance/journal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref, debit, credit, account, memo }),
    });
    
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to create journal entry in backend");
    }

    revalidatePath("/finance");
    return { success: true, entry: result.entry };
  } catch (error: any) {
    console.error("createJournalEntry error:", error);
    return { success: false, error: error.message };
  }
}

export async function updateBillStatus(billId: string, status: string) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/finance/bills/${billId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to update bill status in backend");
    }

    revalidatePath("/finance");
    return { success: true, bill: result.bill };
  } catch (error: any) {
    console.error("updateBillStatus error:", error);
    return { success: false, error: error.message };
  }
}
