import { $algolia } from 'connectors';
import type { ClipAlgolia } from 'documents/clip';
import type { CollectionFromPrisma } from 'forms/footage/collection/[id]/data/prisma';
import { normalizeFrn } from 'utils/helpers';
import { UnPublishActionPayload } from '../../server/actions';

const indexName = process.env.CLIPS_ALG_INDEX;

export async function addCollxToClipInAlgolia(
  collection: CollectionFromPrisma,
  clipFromAlgolia: ClipAlgolia,
): Promise<number> {
  const response = await $algolia.partialUpdateObject({
    indexName,
    objectID: clipFromAlgolia.objectID,
    attributesToUpdate: {
      collections: { _operation: 'AddUnique', value: collection.frn },
    },
  });
  if (!response.taskID) throw new Error(); // unknown if/how this could happen

  return response.taskID;
}

export async function removeCollxFromClipInAlgolia({
  id: clipId,
  subId: collxId,
}: Pick<UnPublishActionPayload, 'id' | 'subId'>): Promise<number> {
  const response = await $algolia.partialUpdateObject({
    indexName,
    objectID: normalizeFrn(clipId),
    attributesToUpdate: {
      collections: {
        _operation: 'Remove',
        value: normalizeFrn(collxId, 'group'),
      },
    },
  });
  if (!response.taskID) throw new Error(); // ditto

  return response.taskID;
}
