// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { $algolia } from 'connectors';
import type { ClipAlgolia } from 'documents/clip';
import { normalizeFrn, normalizeTitle } from 'utils/helpers';
import { type ModelFromPrisma } from '../../../../data/prisma';
import { UnPublishActionPayload } from '../../server/actions';

const indexName = process.env.CLIPS_ALG_INDEX;

/**
 * This is unique among this kind of function--there's really no atomic way to update a Model in a Clip in Algolia,
 * since most information about the Models in a Clip is presented as composite data.
 */
export async function addModelToClipInAlgolia(
  model: ModelFromPrisma,
  clipFromAlgolia: ClipAlgolia,
): Promise<number> {
  const response = await $algolia.partialUpdateObject({
    indexName,
    objectID: clipFromAlgolia.objectID,
    attributesToUpdate: {
      models: { _operation: 'AddUnique', value: model.frn },
      age: [
        ...new Set([
          ...clipFromAlgolia.age,
          ...model.ages.map(({ age }) => normalizeTitle(age)),
        ]),
      ],
      ethnicity: [
        ...new Set([
          ...clipFromAlgolia.ethnicity,
          ...model.ethnicities.map(({ ethnicity }) =>
            normalizeTitle(ethnicity),
          ),
        ]),
      ],
      gender: [
        ...new Set([
          ...clipFromAlgolia.gender,
          ...model.genders.map(({ gender }) => normalizeTitle(gender)),
        ]),
      ],
      keywords: [
        ...new Set([
          ...clipFromAlgolia.keywords,
          ...(model.keywords as string[]),
        ]),
      ],
      peopleCount: !clipFromAlgolia.models?.length
        ? // Bearing in mind our Model alone already makes 1, etc.…
          'one'
        : clipFromAlgolia.models.length === 1
          ? 'two'
          : 'three +',
      searchWords: [
        ...new Set([
          ...clipFromAlgolia.keywords,
          ...(model.keywords as string[]),
        ]),
      ],
    },
  });
  if (!response.taskID) throw new Error(); // unknown if/how this could happen

  return response.taskID;
}

export async function removeModelFromClipInAlgolia({
  id: clipId,
  subId: modelId,
}: Pick<UnPublishActionPayload, 'id' | 'subId'>): Promise<number> {
  const response = await $algolia.partialUpdateObject({
    indexName,
    objectID: normalizeFrn(clipId),
    attributesToUpdate: {
      models: { _operation: 'Remove', value: modelId },
    },
  });
  if (!response.taskID) throw new Error(); // ditto

  return response.taskID;
}
