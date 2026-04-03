import { UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { $ddb } from 'connectors';
import { ClipInCollxDdb } from 'documents/collection';

import type { FRN } from 'documents/definitions';
import { extractId, normalizeFrn } from 'utils/helpers';
import { getCollxFromDdb } from '../../../../data/ddb';
import { getClip } from '../../../../data/prisma';
import type { PublishActionPayload } from '../../server/actions';

const TableName = process.env.COLLX_DDB_TABLE;

export async function addClipToCollxInDdb({
  id: collxId,
  subId: clipId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<ClipInCollxDdb> {
  const collxDoc = await getCollxFromDdb(collxId);
  if (!collxDoc) throw new Error(); // Avoid race condition or other mess.

  const { frn, title, approvedForPublish } = await getClip(clipId);

  const response = await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(collxId, 'group') } },
      UpdateExpression: 'SET #D = :d',
      ExpressionAttributeNames: { '#D': 'Document' },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify({
            ...collxDoc,
            clips: [
              ...(collxDoc.clips ?? []),
              ...[{ frn, title, approvedForPublish }],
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

export async function removeClipFromCollxInDdb({
  id: collxId,
  subId: clipId,
}: Pick<PublishActionPayload, 'id' | 'subId'>) {
  const collxDoc = await getCollxFromDdb(collxId);
  if (!collxDoc) throw new Error(); // Avoid race condition or other mess.

  await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(collxId, 'group') } },
      UpdateExpression: 'SET #D = :d',
      ExpressionAttributeNames: { '#D': 'Document' },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify({
            ...collxDoc,
            clips: collxDoc.clips?.filter(
              ({ frn }) => frn !== normalizeFrn(clipId),
            ),
          }),
        },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );
}
