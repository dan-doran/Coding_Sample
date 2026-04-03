import { $prismaFootage } from 'connectors';

import type { ID } from 'documents/definitions';
import type { ClipFromPrisma } from 'forms/footage/clip/[id]/data/prisma';
import { notFound } from 'next/navigation';
import { normalizeFrn } from 'utils/helpers';

export async function isClipApproved(id: ID): Promise<boolean> {
  const result = await $prismaFootage.clip.findUnique({
    select: { approvedForPublish: true },
    where: { frn: normalizeFrn(id) },
  });
  if (!result) notFound(); // not real

  return result.approvedForPublish;
}

export async function getClipPublishedAt(id: ID): Promise<Date | undefined> {
  const result = await $prismaFootage.clip.findUnique({
    select: { publishedAt: true },
    where: { frn: normalizeFrn(id) },
  });

  return result?.publishedAt ?? undefined;
}

export async function setClipPublishedAt(
  id: ID,
  /** Use `null` to roll back. **/
  date: Date | null,
): Promise<ClipFromPrisma> {
  const result = await $prismaFootage.clip.findUniqueOrThrow({
    where: { frn: normalizeFrn(id) },
  });
  if (date !== null && result.publishedAt !== null)
    // NB preserve any previous timestamp, unless rolling back.
    return result;

  return $prismaFootage.clip.update({
    data: { publishedAt: date },
    where: { frn: normalizeFrn(id) },
  });
}
