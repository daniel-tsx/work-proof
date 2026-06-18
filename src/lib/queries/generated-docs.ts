import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { generatedDocs } from "@/db/schema";

export async function listGeneratedDocs(userId: string) {
  return db
    .select({
      id: generatedDocs.id,
      title: generatedDocs.title,
      format: generatedDocs.format,
      createdAt: generatedDocs.createdAt,
      selectedWinIds: generatedDocs.selectedWinIds,
    })
    .from(generatedDocs)
    .where(eq(generatedDocs.userId, userId))
    .orderBy(desc(generatedDocs.createdAt));
}

export async function getGeneratedDoc(id: string, userId: string) {
  return db.query.generatedDocs.findFirst({
    where: and(eq(generatedDocs.id, id), eq(generatedDocs.userId, userId)),
  });
}
