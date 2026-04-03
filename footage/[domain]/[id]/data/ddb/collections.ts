import { GetItemCommand, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { $ddb } from 'connectors';
import type {
  ClipInCollxDdb,
  CollectionDdb,
  CollxInCollxDdb,
} from 'documents/collection';

import type { ID } from 'documents/definitions';
import { normalizeFrn } from 'utils/helpers';

const TableName = process.env.COLLX_DDB_TABLE;

export async function getCollxFromDdb(
  id: ID,
): Promise<
  CollectionDdb & { clips: ClipInCollxDdb[]; collections: CollxInCollxDdb[] }
> {
  const { Item } = await $ddb.send(
    new GetItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(id, 'group') } },
      AttributesToGet: ['Document'],
    }),
  );

  return Item?.Document.S ? JSON.parse(Item.Document.S) : undefined;
}

export async function upsertCollxToDdb(
  id: ID,
  collection: CollectionDdb,
): Promise<CollectionDdb> {
  const response = await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(id, 'group') } },
      UpdateExpression: 'SET #D = :d, #P = :p',
      ExpressionAttributeNames: {
        '#D': 'Document',
        '#P': 'Date_FirstPublish',
      },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify(collection),
        },
        ':p': { S: new Date(collection.publishedAt).toISOString() },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );

  return JSON.parse(response.Attributes!.Document.S ?? '{}');
}
