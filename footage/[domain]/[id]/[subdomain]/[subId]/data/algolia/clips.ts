import type { ApiError } from '@algolia/client-common';
import { $algolia } from 'connectors';
import type { ClipAlgolia } from 'documents/clip';
import type { ID } from 'documents/definitions';
import { normalizeFrn } from 'utils/helpers';

const indexName = process.env.CLIPS_ALG_INDEX;

export async function getParentClipFromAlgolia(id: ID): Promise<ClipAlgolia> {
  try {
    // NB below will throw if ObjectID not found--which we want to avoid persisting race condition or other mess.
    return (await $algolia.getObject({
      indexName,
      objectID: normalizeFrn(id),
    })) as ClipAlgolia;
  } catch (error) {
    if ((error as ApiError).message.includes('not exist'))
      throw new Error('The parent document is not published.');
    throw error;
  }
}
