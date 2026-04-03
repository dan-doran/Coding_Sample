import type { ApiError } from '@algolia/client-common';
import { $algolia } from 'connectors';
import type { ClipAlgolia } from 'documents/clip';

import type { ID } from 'documents/definitions';
import { normalizeFrn } from 'utils/helpers';

const indexName = process.env.CLIPS_ALG_INDEX;

export async function getClipFromAlgolia(
  id: ID,
): Promise<ClipAlgolia | undefined> {
  try {
    return (await $algolia.getObject({
      indexName,
      objectID: normalizeFrn(id),
    })) as ClipAlgolia;
  } catch (error) {
    if (!(error as ApiError).message.includes('not exist')) throw error;
  }
}

export async function upsertClipToAlgolia(
  clip: ClipAlgolia,
  existingClip?: ClipAlgolia,
): Promise<number> {
  const response = await $algolia.saveObject({
    indexName,
    body: {
      ...clip,
      // Preserve these fields in case they were set by the outside system.
      performanceRank: existingClip?.performanceRank ?? 0,
      performanceRankB: existingClip?.performanceRankB ?? 0,
      lightbox: existingClip?.lightbox,
    },
  });
  if (!response.taskID) throw new Error(); // unknown if/how this could happen

  return response.taskID;
}

export async function removeClipFromAlgolia(id: ID): Promise<number> {
  const response = await $algolia.deleteObject({
    indexName,
    objectID: normalizeFrn(id),
  });

  return response.taskID;
}
