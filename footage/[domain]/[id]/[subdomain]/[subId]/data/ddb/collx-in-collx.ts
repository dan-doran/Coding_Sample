import { UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { $ddb } from 'connectors';
import type { CollxInCollxDdb } from 'documents/collection';

import type { FRN } from 'documents/definitions';
import { getCollection } from 'forms/footage/collection/[id]/data/prisma';
import { extractId, normalizeFrn } from 'utils/helpers';
import { getCollxFromDdb } from '../../../../data/ddb';
import type { PublishActionPayload } from '../../server/actions';

const TableName = process.env.COLLX_DDB_TABLE;

export async function addCollxToCollxInDdb({
  id: inCollxId,
  subId: collxId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<CollxInCollxDdb> {
  const collxDoc = await getCollxFromDdb(inCollxId);
  if (!collxDoc) throw new Error(); // Avoid race condition or other mess.

  const { frn, title, approvedForPublish } = await getCollection(collxId);

  const response = await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(inCollxId, 'group') } },
      UpdateExpression: 'SET #D = :d',
      ExpressionAttributeNames: { '#D': 'Document' },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify({
            ...collxDoc,
            collections: [
              ...(collxDoc.collections ?? []),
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

export async function removeCollxFromCollxInDdb({
  id: inCollxId,
  subId: collxId,
}: Pick<PublishActionPayload, 'id' | 'subId'>) {
  const collxDoc = await getCollxFromDdb(inCollxId);
  if (!collxDoc) throw new Error(); // Avoid race condition or other mess.

  await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(inCollxId, 'group') } },
      UpdateExpression: 'SET #D = :d',
      ExpressionAttributeNames: { '#D': 'Document' },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify({
            ...collxDoc,
            collections: collxDoc.collections?.filter(
              ({ frn }) => frn !== normalizeFrn(collxId, 'group'),
            ),
          }),
        },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );
}
