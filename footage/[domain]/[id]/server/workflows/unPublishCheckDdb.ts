import { type ClipDdb } from 'documents/clip';
import { type CollectionDdb } from 'documents/collection';

import type { ID } from 'documents/definitions';
import { type SceneDdb } from 'documents/scene';
import type { ServerActionResponse } from 'hooks/server';
import { redirect } from 'next/navigation';
import { type ZodFormattedError } from 'zod';
import {
  getClipFromDdb,
  getCollxFromDdb,
  getSceneFromDdb,
  upsertClipToDdb,
  upsertCollxToDdb,
  upsertSceneToDdb,
} from '../../data/ddb';
import type { UnPublishActionPayload } from '../actions';
import { DdbCheckData } from './publishCheckDdb';

export default async function unPublishCheckDdb({
  domain,
  id,
}: UnPublishActionPayload): Promise<ServerActionResponse<DdbCheckData>> {
  switch (domain) {
    case 'clip':
      return unPublishCheckClip(id);
    case 'collection':
      return unPublishCheckCollx(id);
    case 'model':
      return {
        subtype: 'success',
        message: 'No Models in DDB.',
      };
    case 'scene':
      return unPublishCheckScene(id);
    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404.
  }
}

async function unPublishCheckClip(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<ClipDdb | ZodFormattedError<ClipDdb>>>
> {
  // 1. Check
  // This is WiP and we don't care what state it's in--just that its `approvedForPublish` is _not_ set to true.
  const clipFromDdb = await getClipFromDdb(id);
  if (!clipFromDdb?.approvedForPublish)
    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(clipFromDdb),
    } as Extract<
      ServerActionResponse<Readonly<ClipDdb>>,
      { subtype: 'success' }
    >;

  // 2. Un-Publish
  // A bit of a hack, to save network calls, and because we assume this is merely a timing issue.
  await upsertClipToDdb(id, {
    ...clipFromDdb,
    approvedForPublish: false,
  });

  return {
    subtype: 'success',
    message: 'Unpublish failure',
    data: Object.freeze(clipFromDdb),
  } as Extract<ServerActionResponse<Readonly<ClipDdb>>, { subtype: 'success' }>;
}

async function unPublishCheckCollx(
  id: ID,
): Promise<
  ServerActionResponse<
    Readonly<CollectionDdb | ZodFormattedError<CollectionDdb>>
  >
> {
  // 1. Check
  // This is WiP and we don't care what state it's in--just that its `approvedForPublish` is _not_ set to true.
  const collectionFromDdb = await getCollxFromDdb(id);
  if (!collectionFromDdb?.approvedForPublish)
    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(collectionFromDdb),
    } as Extract<
      ServerActionResponse<Readonly<CollectionDdb>>,
      { subtype: 'success' }
    >;

  // 2. Un-publish
  // A bit of a hack, to save network calls, and because we assume this is merely a timing issue.
  await upsertCollxToDdb(id, {
    ...collectionFromDdb,
    approvedForPublish: false,
  });

  return {
    subtype: 'success',
    message: 'Unpublish failure',
    data: Object.freeze(collectionFromDdb),
  } as Extract<
    ServerActionResponse<Readonly<CollectionDdb>>,
    { subtype: 'success' }
  >;
}

// No Model table in DynamoDB at this time.

async function unPublishCheckScene(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<SceneDdb | ZodFormattedError<SceneDdb>>>
> {
  // 1. Check
  // This is WiP and we don't care what state it's in--just that its `approvedForPublish` is _not_ set to true.
  const sceneFromDdb = await getSceneFromDdb(id);
  if (!sceneFromDdb?.approvedForPublish)
    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(sceneFromDdb),
    } as Extract<
      ServerActionResponse<Readonly<SceneDdb>>,
      { subtype: 'success' }
    >;

  // 2. Un-publish
  // A bit of a hack, to save network calls, and because we assume this is merely a timing issue.
  await upsertSceneToDdb(id, {
    ...sceneFromDdb,
    approvedForPublish: false,
  });

  return {
    subtype: 'success',
    message: 'Unpublish failure',
    data: Object.freeze(sceneFromDdb),
  } as Extract<
    ServerActionResponse<Readonly<SceneDdb>>,
    { subtype: 'success' }
  >;
}
