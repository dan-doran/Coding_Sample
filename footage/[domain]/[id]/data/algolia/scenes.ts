import type { ApiError } from '@algolia/client-common';
import { $algolia } from 'connectors';

import type { ID } from 'documents/definitions';
import type { SceneAlgolia } from 'documents/scene';
import { normalizeFrn } from 'utils/helpers';

const indexName = process.env.SCENES_ALG_INDEX;

export async function getSceneFromAlgolia(
  id: ID,
): Promise<SceneAlgolia | undefined> {
  try {
    return (await $algolia.getObject({
      indexName,
      objectID: normalizeFrn(id, 'scene'),
    })) as SceneAlgolia;
  } catch (error) {
    if (!(error as ApiError).message.includes('not exist')) throw error;
  }
}

export async function upsertSceneToAlgolia(
  scene: SceneAlgolia,
): Promise<number> {
  const response = await $algolia.saveObject({
    indexName,
    body: scene,
  });
  if (!response.taskID) throw new Error(); // unknown if/how this could happen

  return response.taskID;
}

export async function removeSceneFromAlgolia(id: ID): Promise<number> {
  const response = await $algolia.deleteObject({
    indexName,
    objectID: normalizeFrn(id, 'scene'),
  });

  return response.taskID;
}
