"use server";

import { revalidatePath } from "next/cache";

const BACKEND_URL = process.env.BACKEND_API_URL || "http://localhost:3001";

export async function updateTaskPosition(taskId: string, targetColumn: string) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/projects/tasks/${taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ column: targetColumn }),
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to update task position in backend");
    }

    revalidatePath("/projects");
    return { success: true, task: result.task };
  } catch (error: any) {
    console.error("updateTaskPosition error:", error);
    return { success: false, error: error.message };
  }
}

export async function createProject(
  id: string,
  name: string,
  lead: string,
  budget: number,
  due: string,
) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name, lead, budget, due }),
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to create project in backend");
    }

    revalidatePath("/projects");
    return { success: true, project: result.project };
  } catch (error: any) {
    console.error("createProject error:", error);
    return { success: false, error: error.message };
  }
}
