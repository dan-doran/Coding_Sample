import type { ApiError } from '@algolia/client-common';
import { $algolia } from 'connectors';

import type { ID } from 'documents/definitions';
import type { ModelAlgolia } from 'documents/model';

const indexName = process.env.MODELS_ALG_INDEX;

export async function getModelFromAlgolia(
  id: ID,
): Promise<ModelAlgolia | undefined> {
  try {
    return (await $algolia.getObject({
      indexName,
      objectID: id,
    })) as ModelAlgolia;
  } catch (error) {
    if (!(error as ApiError).message.includes('not exist')) throw error;
  }
}

export async function upsertModelToAlgolia(
  model: ModelAlgolia,
): Promise<number> {
  const response = await $algolia.saveObject({
    indexName,
    body: model,
  });
  if (!response.taskID) throw new Error(); // unknown if/how this could happen

  return response.taskID;
}

export async function removeModelFromAlgolia(id: ID): Promise<number> {
  const response = await $algolia.deleteObject({
    indexName,
    objectID: id,
  });

  return response.taskID;
}
