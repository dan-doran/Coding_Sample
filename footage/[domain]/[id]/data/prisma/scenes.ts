import { $prismaFootage } from 'connectors';

import type { ID } from 'documents/definitions';
import { SceneFromPrisma } from 'forms/footage/scene/[id]/data/prisma';
import { notFound } from 'next/navigation';
import { normalizeFrn } from 'utils/helpers';

export async function isSceneApproved(id: ID): Promise<boolean> {
  const result = await $prismaFootage.scene.findUnique({
    select: { approvedForPublish: true },
    where: { frn: normalizeFrn(id, 'scene') },
  });
  if (!result) notFound(); // not real

  return result.approvedForPublish;
}

export async function getScenePublishedAt(id: ID): Promise<Date | undefined> {
  const result = await $prismaFootage.scene.findUnique({
    select: { publishedAt: true },
    where: { frn: normalizeFrn(id) },
  });

  return result?.publishedAt ?? undefined;
}

export async function setScenePublishedAt(
  id: ID,
  /** Use `null` to roll back. **/
  date: Date | null,
): Promise<Omit<SceneFromPrisma, 'playlistTitle'>> {
  const result = await $prismaFootage.scene.findUniqueOrThrow({
    where: { frn: normalizeFrn(id, 'scene') },
  });
  if (date !== null && result.publishedAt !== null)
    // NB preserve any previous timestamp, unless rolling back.
    return result;

  return $prismaFootage.scene.update({
    data: { publishedAt: date },
    where: { frn: normalizeFrn(id, 'scene') },
  });
}
