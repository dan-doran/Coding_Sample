import { UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { $ddb } from 'connectors';
import type { CollxInClipDdb } from 'documents/clip';

import type { FRN } from 'documents/definitions';
import { getCollection } from 'forms/footage/collection/[id]/data/prisma';
import { extractId, normalizeFrn } from 'utils/helpers';
import { getClipFromDdb } from '../../../../data/ddb';
import type { PublishActionPayload } from '../../server/actions';

const TableName = process.env.CLIPS_DDB_TABLE;

export async function addCollxToClipInDdb({
  id: clipId,
  subId: collxId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<CollxInClipDdb> {
  const clipDoc = await getClipFromDdb(clipId);
  if (!clipDoc) throw new Error(); // Avoid race condition or other mess.

  const { frn, title, approvedForPublish } = await getCollection(collxId);

  const response = await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(clipId) } },
      UpdateExpression: 'SET #D = :d',
      ExpressionAttributeNames: { '#D': 'Document' },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify({
            ...clipDoc,
            collections: [
              ...(clipDoc.collections ?? []),
              ...[{ frn, title, approvedForPublish }],
            ],
          }),
        },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );

  return JSON.parse(response.Attributes!.Document.S!).collections.find(
    ({ frn }: { frn: FRN }) => extractId(frn, 'group') === collxId,
  );
}

export async function removeCollxFromClipInDdb({
  id: clipId,
  subId: collxId,
}: Pick<PublishActionPayload, 'id' | 'subId'>) {
  const clipDoc = await getClipFromDdb(clipId);
  if (!clipDoc) throw new Error(); // Avoid race condition or other mess.

  await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(clipId) } },
      UpdateExpression: 'SET #D = :d',
      ExpressionAttributeNames: { '#D': 'Document' },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify({
            ...clipDoc,
            collections: clipDoc.collections?.filter(
              ({ frn }) => frn !== normalizeFrn(collxId, 'group'),
            ),
          }),
        },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );
}
