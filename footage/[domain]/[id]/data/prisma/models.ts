import { $prismaFootage } from 'connectors';

import type { ID } from 'documents/definitions';
import { ModelFromPrisma } from 'forms/footage/model/[id]/data/prisma';
import { notFound } from 'next/navigation';

export async function isModelApproved(id: ID): Promise<boolean> {
  const result = await $prismaFootage.model.findUnique({
    select: { approvedForPublish: true },
    where: { frn: id },
  });
  if (!result) notFound(); // not real

  return result.approvedForPublish;
}

export async function getModelPublishedAt(id: ID): Promise<Date | undefined> {
  const result = await $prismaFootage.model.findUnique({
    select: { publishedAt: true },
    where: { frn: id },
  });

  return result?.publishedAt ?? undefined;
}

export async function setModelPublishedAt(
  id: ID,
  /** Use `null` to roll back. **/
  date: Date | null,
): Promise<ModelFromPrisma> {
  const result = await $prismaFootage.model.findUniqueOrThrow({
    where: { frn: id },
  });
  if (date !== null && result.publishedAt !== null)
    // NB preserve any previous timestamp, unless rolling back.
    return result;

  return $prismaFootage.model.update({
    data: { publishedAt: date },
    where: { frn: id },
  });
}
