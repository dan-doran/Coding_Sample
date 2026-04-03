import { GetItemCommand, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { $ddb } from 'connectors';

import type { ID } from 'documents/definitions';
import type { ClipInSceneDdb, SceneDdb } from 'documents/scene';
import { normalizeFrn } from 'utils/helpers';

const TableName = process.env.SCENES_DDB_TABLE;

export async function getSceneFromDdb(
  id: ID,
): Promise<SceneDdb & { clips: ClipInSceneDdb[] }> {
  const { Item } = await $ddb.send(
    new GetItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(id, 'scene') } },
      AttributesToGet: ['Document'],
    }),
  );

  return Item?.Document.S ? JSON.parse(Item.Document.S) : undefined;
}

export async function upsertSceneToDdb(
  id: ID,
  scene: SceneDdb,
): Promise<SceneDdb> {
  const response = await $ddb.send(
    new UpdateItemCommand({
      TableName,
      Key: { FRN: { S: normalizeFrn(id, 'scene') } },
      UpdateExpression: 'SET #D = :d, #P = :p',
      ExpressionAttributeNames: {
        '#D': 'Document',
        '#P': 'Date_FirstPublish',
      },
      ExpressionAttributeValues: {
        ':d': {
          S: JSON.stringify(scene),
        },
        ':p': { S: new Date(scene.publishedAt).toISOString() },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );

  return JSON.parse(response.Attributes!.Document.S ?? '{}');
}
