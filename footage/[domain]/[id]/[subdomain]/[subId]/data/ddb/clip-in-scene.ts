import { UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { $ddb } from 'connectors';

import type { FRN } from 'documents/definitions';
import { ClipInSceneDdb } from 'documents/scene';
import { extractId, normalizeFrn } from 'utils/helpers';
import { getSceneFromDdb } from '../../../../data/ddb';
import { getClip } from '../../../../data/prisma';
import type { PublishActionPayload } from '../../server/actions';

const TableName = process.env.SCENES_DDB_TABLE;

export async function addClipToSceneInDdb({
  id: sceneId,
  subId: clipId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<ClipInSceneDdb> {
  const sceneDoc = await getSceneFromDdb(sceneId);
  if (!sceneDoc) throw new Error(); // Avoid race condition or other mess.

  const { frn, title, approvedForPublish } = await getClip(clipId);

  const response = await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(sceneId, 'scene') } },
      UpdateExpression: 'SET #D = :d',
      ExpressionAttributeNames: { '#D': 'Document' },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify({
            ...sceneDoc,
            clips: [
              ...(sceneDoc.clips ?? []),
              ...[
                {
                  frn,
                  title,
                  approvedForPublish,
                },
              ],
            ],
          }),
        },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );

  return JSON.parse(response.Attributes!.Document.S!).clips.find(
    ({ frn }: { frn: FRN }) => extractId(frn) === clipId,
  );
}

export async function removeClipFromSceneInDdb({
  id: sceneId,
  subId: clipId,
}: Pick<PublishActionPayload, 'id' | 'subId'>) {
  const sceneDoc = await getSceneFromDdb(sceneId);
  if (!sceneDoc) throw new Error(); // Avoid race condition or other mess.

  await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(sceneId, 'scene') } },
      UpdateExpression: 'SET #D = :d',
      ExpressionAttributeNames: { '#D': 'Document' },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify({
            ...sceneDoc,
            clips: sceneDoc.clips?.filter(
              ({ frn }) => frn !== normalizeFrn(clipId),
            ),
          }),
        },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );
}
