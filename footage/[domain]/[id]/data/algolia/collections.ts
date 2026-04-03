import { ApiError } from '@algolia/client-common';
import { $algolia } from 'connectors';
import type { CollectionAlgolia } from 'documents/collection';

import type { ID } from 'documents/definitions';
import { normalizeFrn } from 'utils/helpers';

const indexName = process.env.COLLX_ALG_INDEX;

export async function getCollxFromAlgolia(
  id: ID,
): Promise<CollectionAlgolia | undefined> {
  try {
    return (await $algolia.getObject({
      indexName,
      objectID: normalizeFrn(id, 'group'),
    })) as CollectionAlgolia;
  } catch (error) {
    if (!(error as ApiError).message.includes('not exist')) throw error;
  }
}

export async function upsertCollxToAlgolia(
  collection: CollectionAlgolia,
): Promise<number> {
  const response = await $algolia.saveObject({
    indexName,
    body: collection,
  });
  if (!response.taskID) throw new Error(); // unknown if/how this could happen

  return response.taskID;
}

export async function removeCollxFromAlgolia(id: ID): Promise<number> {
  const response = await $algolia.deleteObject({
    indexName,
    objectID: normalizeFrn(id, 'group'),
  });

  return response.taskID;
}
