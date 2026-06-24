"use server";

import { revalidatePath } from "next/cache";

const BACKEND_URL = process.env.BACKEND_API_URL || "http://localhost:3001";

export async function submitLeaveRequest(
  employeeName: string,
  type: string,
  from: string,
  to: string,
) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/hr/leave`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeName, type, from, to }),
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to submit leave request in backend");
    }

    revalidatePath("/hr");
    return { success: true, request: result.request };
  } catch (error: any) {
    console.error("submitLeaveRequest error:", error);
    return { success: false, error: error.message };
  }
}

export async function updateLeaveStatus(leaveId: string, status: string) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/hr/leave/${leaveId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to update leave status in backend");
    }

    revalidatePath("/hr");
    return { success: true, request: result.request };
  } catch (error: any) {
    console.error("updateLeaveStatus error:", error);
    return { success: false, error: error.message };
  }
}

export async function clockInOut(employeeName: string, type: "In" | "Out") {
  try {
    const response = await fetch(`${BACKEND_URL}/api/hr/clock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeName, type }),
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed clock operation in backend");
    }

    revalidatePath("/hr");
    return { success: true, log: result.log };
  } catch (error: any) {
    console.error("clockInOut error:", error);
    return { success: false, error: error.message };
  }
}
