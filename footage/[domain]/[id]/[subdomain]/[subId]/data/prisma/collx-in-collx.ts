import { $prismaFootage } from 'connectors';
import { normalizeFrn } from 'utils/helpers';
import type { PublishActionPayload } from '../../server/actions';

export async function isCollxInCollx({
  id: inCollxId,
  subId: collxId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<boolean> {
  const result = await $prismaFootage.collection.findUnique({
    include: {
      collections: { where: { frn: normalizeFrn(inCollxId, 'group') } },
    },
    where: { frn: normalizeFrn(collxId, 'group') },
  });

  return result?.collections !== undefined && result.collections.length > 0;
}
