import { $prismaFootage } from 'connectors';
import { normalizeFrn } from 'utils/helpers';
import type { PublishActionPayload } from '../../server/actions';

export async function isModelInClip({
  id: clipId,
  subId: modelId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<boolean> {
  const result = await $prismaFootage.clip.findUnique({
    include: {
      models: { where: { frn: modelId } },
    },
    where: { frn: normalizeFrn(clipId) },
  });

  return result?.models !== undefined && result.models.length > 0;
}
