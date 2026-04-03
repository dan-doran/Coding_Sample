import { UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { $ddb } from 'connectors';
import type { ModelInClipDdb } from 'documents/clip';
import type { FRN } from 'documents/definitions';
import { normalizeFrn } from 'utils/helpers';
import { getClipFromDdb } from '../../../../data/ddb';
import { getModel } from '../../../../data/prisma';
import type { PublishActionPayload } from '../../server/actions';

const TableName = process.env.CLIPS_DDB_TABLE;

export async function addModelToClipInDdb({
  id: clipId,
  subId: modelId,
}: Pick<PublishActionPayload, 'id' | 'subId'>): Promise<ModelInClipDdb> {
  const clipDoc = await getClipFromDdb(clipId);
  if (!clipDoc) throw new Error(); // Avoid race condition or other mess.

  const { frn, keywords, searchable, approvedForPublish } =
    await getModel(modelId);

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
            models: [
              ...(clipDoc.models ?? []),
              ...[
                {
                  frn,
                  keywords,
                  searchable,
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

  return JSON.parse(response.Attributes!.Document.S!).models.find(
    ({ frn }: { frn: FRN }) => frn === modelId,
  );
}

export async function removeModelFromClipInDdb({
  id: clipId,
  subId: modelId,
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
            models: clipDoc.models?.filter(({ frn }) => frn !== modelId),
          }),
        },
      },
      ReturnValues: 'ALL_NEW',
    }),
  );
}
