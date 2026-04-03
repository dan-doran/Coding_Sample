import { $prismaFootage } from 'connectors';
import { normalizeFrn } from 'utils/helpers';
import type { PublishActionPayload } from '../../server/actions';

export async function isClipInModel({
  id: modelId,
  subId: clipId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<boolean> {
  const result = await $prismaFootage.model.findUnique({
    include: {
      clips: { where: { frn: normalizeFrn(clipId) } },
    },
    where: { frn: modelId },
  });

  return result?.clips !== undefined && result.clips.length > 0;
}
