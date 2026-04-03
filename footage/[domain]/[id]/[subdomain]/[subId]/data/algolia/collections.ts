import type { ApiError } from '@algolia/client-common';
import { $algolia } from 'connectors';
import type { CollectionAlgolia } from 'documents/collection';
import type { ID } from 'documents/definitions';
import { normalizeFrn } from 'utils/helpers';

const indexName = process.env.COLLX_ALG_INDEX;

export async function getParentCollxFromAlgolia(
  id: ID,
): Promise<CollectionAlgolia> {
  try {
    // NB below will throw if ObjectID not found--which we want to avoid persisting race condition or other mess.
    return (await $algolia.getObject({
      indexName,
      objectID: normalizeFrn(id, 'group'),
    })) as CollectionAlgolia;
  } catch (error) {
    if ((error as ApiError).message.includes('not exist'))
      throw new Error('The parent document is not published.');
    throw error;
  }
}
