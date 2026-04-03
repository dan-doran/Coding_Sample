import { $prismaFootage } from 'connectors';
import { normalizeFrn } from 'utils/helpers';
import type { PublishActionPayload } from '../../server/actions';

export async function isCollxInClip({
  id: clipId,
  subId: collxId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<boolean> {
  const result = await $prismaFootage.clip.findUnique({
    include: {
      collections: {
        where: {
          frn: normalizeFrn(collxId, 'group'),
        },
      },
    },
    where: { frn: normalizeFrn(clipId) },
  });

  return result?.collections !== undefined && result.collections.length > 0;
}
