import { GetItemCommand, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { $ddb } from 'connectors';
import type { ClipDdb, CollxInClipDdb, ModelInClipDdb } from 'documents/clip';

import type { ID } from 'documents/definitions';
import { normalizeFrn } from 'utils/helpers';

const TableName = process.env.CLIPS_DDB_TABLE;

export async function getClipFromDdb(
  id: ID,
): Promise<
  ClipDdb & { models: ModelInClipDdb[]; collections: CollxInClipDdb[] }
> {
  const { Item } = await $ddb.send(
    new GetItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(id) } },
      AttributesToGet: ['Document'],
    }),
  );

  return Item?.Document.S ? JSON.parse(Item.Document.S) : undefined;
}

export async function upsertClipToDdb(id: ID, clip: ClipDdb): Promise<ClipDdb> {
  const response = await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(id) } },
      UpdateExpression: 'SET #D = :d, #P = :p',
      ExpressionAttributeNames: {
        '#D': 'Document',
        '#P': 'Date_FirstPublish',
      },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify(clip),
        },
        ':p': { S: new Date(clip.publishedAt).toISOString() },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );

  return JSON.parse(response.Attributes!.Document.S!);
}
