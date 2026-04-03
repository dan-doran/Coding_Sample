import { $prismaFootage } from 'connectors';
import type { ID } from 'documents/definitions';
import type { CollectionFromPrisma } from 'forms/footage/collection/[id]/data/prisma';
import { notFound } from 'next/navigation';
import { normalizeFrn } from 'utils/helpers';

export async function isCollectionApproved(id: ID): Promise<boolean> {
  const result = await $prismaFootage.collection.findUnique({
    select: { approvedForPublish: true },
    where: { frn: normalizeFrn(id, 'group') },
  });
  if (!result) notFound(); // not real

  return result.approvedForPublish;
}

export async function getCollxPublishedAt(id: ID): Promise<Date | undefined> {
  const result = await $prismaFootage.collection.findUnique({
    select: { publishedAt: true },
    where: { frn: normalizeFrn(id) },
  });

  return result?.publishedAt ?? undefined;
}

export async function setCollectionPublishedAt(
  id: ID,
  /** Use `null` to roll back. **/
  date: Date | null,
): Promise<CollectionFromPrisma> {
  const result = await $prismaFootage.collection.findUniqueOrThrow({
    where: { frn: normalizeFrn(id, 'group') },
  });
  if (date !== null && result.publishedAt !== null)
    // NB preserve any previous timestamp, unless rolling back.
    return result;

  return $prismaFootage.collection.update({
    data: { publishedAt: date },
    where: { frn: normalizeFrn(id, 'group') },
  });
}
