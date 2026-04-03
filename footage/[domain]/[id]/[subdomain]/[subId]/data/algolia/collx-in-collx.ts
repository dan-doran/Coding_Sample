import { $algolia } from 'connectors';
import { type CollectionAlgolia, CollxInCollxDdb } from 'documents/collection';
import { normalizeFrn } from 'utils/helpers';
import type { UnPublishActionPayload } from '../../server/actions';

const indexName = process.env.COLLX_ALG_INDEX;

export async function addCollxToCollxInAlgolia(
  collection: CollxInCollxDdb,
  collxFromAlgolia: CollectionAlgolia,
): Promise<number> {
  const response = await $algolia.partialUpdateObject({
    indexName,
    objectID: collxFromAlgolia.objectID,
    attributesToUpdate: {
      // Unfortunately Algolia SDK's array operations do not work with object arrays.
      relatedCollections: [
        ...collxFromAlgolia.relatedCollections,
        {
          frn: collection.frn,
          title: collection.title,
        },
      ],
    },
  });
  if (!response.taskID) throw new Error(); // unknown if/how this could happen

  return response.taskID;
}

export async function removeCollxFromCollxInAlgolia({
  id: inCollxId,
  subId: collxId,
  collxFromAlgolia,
}: Pick<UnPublishActionPayload, 'id' | 'subId'> & {
  collxFromAlgolia: CollectionAlgolia;
}): Promise<number> {
  const response = await $algolia.partialUpdateObject({
    indexName,
    objectID: normalizeFrn(inCollxId, 'group'),
    attributesToUpdate: {
      // Unfortunately Algolia SDK's array operations doe not work with object arrays.
      relatedCollections: collxFromAlgolia.relatedCollections.filter(
        ({ frn }) => frn !== normalizeFrn(collxId, 'group'),
      ),
    },
  });
  if (!response.taskID) throw new Error(); // unknown if/how this could happen

  return response.taskID;
}
