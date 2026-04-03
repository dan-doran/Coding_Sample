import { $prismaFootage } from 'connectors';
import { normalizeFrn } from 'utils/helpers';
import type { PublishActionPayload } from '../../server/actions';

export async function isClipInCollx({
  id: collxId,
  subId: clipId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<boolean> {
  const result = await $prismaFootage.collection.findUnique({
    include: {
      clips: { where: { frn: normalizeFrn(clipId) } },
    },
    where: { frn: normalizeFrn(collxId, 'group') },
  });

  return result?.clips !== undefined && result.clips.length > 0;
}
