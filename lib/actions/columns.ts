"use server";
import { getSession } from "../auth/auth";
import { Column, JobApplication } from "../models";
import { revalidatePath } from "next/cache";

export async function deleteColumnContents(id: string) {
  const session = await getSession();

  if (!session?.user) {
    return { error: "Unauthorized" };
  }

  const column = await Column.findOne({ _id: id });

  if (!column) {
    return { error: "Column not found or access denied" };
  }

  try {
    await Promise.all([
      Column.findByIdAndUpdate(id, { $set: { jobApplications: [] } }),
      JobApplication.deleteMany({ columnId: id }),
    ]);

    revalidatePath("/dashboard");
    return { success: true };
  } catch (e) {
    console.error(e);
    return { error: "Failed to delete contents" };
  }
}
