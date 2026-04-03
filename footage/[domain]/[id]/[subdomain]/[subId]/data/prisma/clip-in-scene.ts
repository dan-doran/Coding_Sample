import { $prismaFootage } from 'connectors';
import { normalizeFrn } from 'utils/helpers';
import type { PublishActionPayload } from '../../server/actions';

export async function isClipInScene({
  id: sceneId,
  subId: clipId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<boolean> {
  const result = await $prismaFootage.scene.findUnique({
    include: {
      clips: {
        where: { frn: normalizeFrn(clipId) },
      },
    },
    where: { frn: normalizeFrn(sceneId, 'scene') },
  });

  return result?.clips !== undefined && result.clips.length > 0;
}
