import { clipDdb, type ClipDdb } from 'documents/clip';
import { collectionDdb, type CollectionDdb } from 'documents/collection';
import type { ID } from 'documents/definitions';
import { sceneDdb, type SceneDdb } from 'documents/scene';
import type { ServerActionResponse } from 'hooks/server';
import { redirect } from 'next/navigation';
import type { ZodFormattedError } from 'zod';
import {
  upsertClipToDdb,
  upsertCollxToDdb,
  upsertSceneToDdb,
} from '../../data/ddb';
import { getClip, getCollection, getScene } from '../../data/prisma';
import type { PublishActionPayload } from '../actions';

export type DdbCheckData =
  | Readonly<ClipDdb | ZodFormattedError<ClipDdb>>
  | Readonly<CollectionDdb | ZodFormattedError<CollectionDdb>>
  | Readonly<SceneDdb | ZodFormattedError<SceneDdb>>;

export default async function publishCheckDdb({
  domain,
  id,
}: PublishActionPayload): Promise<ServerActionResponse<DdbCheckData>> {
  switch (domain) {
    case 'clip':
      return publishCheckClip(id);
    case 'collection':
      return publishCheckCollx(id);
    case 'model':
      return {
        subtype: 'success',
        message: 'No Models in DDB.',
      };
    case 'scene':
      return publishCheckScene(id);
    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404.
  }
}

async function publishCheckClip(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<ClipDdb | ZodFormattedError<ClipDdb>>>
> {
  // 1. Check
  const result = await getClip(id, true);
  const clip = clipDdb.safeParse(result);

  // 2. Publish
  if (clip.success) {
    const clipFromDdb = await upsertClipToDdb(id, clip.data);

    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(clipFromDdb),
    } as Extract<
      ServerActionResponse<Readonly<ClipDdb>>,
      { subtype: 'success' }
    >;
  }

  return {
    subtype: 'success',
    message: 'Transformation Error(s)',
    data: Object.freeze(clip.error.format()),
  } as Extract<
    ServerActionResponse<Readonly<ZodFormattedError<ClipDdb>>>,
    { subtype: 'success' }
  >;
}

async function publishCheckCollx(
  id: ID,
): Promise<
  ServerActionResponse<
    Readonly<CollectionDdb | ZodFormattedError<CollectionDdb>>
  >
> {
  // 1. Check
  const result = await getCollection(id, true);
  const collection = collectionDdb.safeParse(result);

  // 2. Publish
  if (collection.success) {
    const collectionFromDdb = await upsertCollxToDdb(id, collection.data);

    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(collectionFromDdb),
    } as Extract<
      ServerActionResponse<Readonly<CollectionDdb>>,
      { subtype: 'success' }
    >;
  }

  return {
    subtype: 'success',
    message: 'Transformation Error(s)',
    data: Object.freeze(collection.error.format()),
  } as Extract<
    ServerActionResponse<Readonly<ZodFormattedError<CollectionDdb>>>,
    { subtype: 'success' }
  >;
}

// No Model table in DynamoDB at this time.

async function publishCheckScene(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<SceneDdb | ZodFormattedError<SceneDdb>>>
> {
  // 1. Check
  const result = await getScene(id, true);
  const scene = sceneDdb.safeParse(result);

  // 2. Publish
  if (scene.success) {
    const sceneFromDdb = await upsertSceneToDdb(id, scene.data);

    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(sceneFromDdb),
    } as Extract<
      ServerActionResponse<Readonly<SceneDdb>>,
      { subtype: 'success' }
    >;
  }

  return {
    subtype: 'success',
    message: 'Transformation Error(s)',
    data: Object.freeze(scene.error.format()),
  } as Extract<
    ServerActionResponse<Readonly<ZodFormattedError<SceneDdb>>>,
    { subtype: 'success' }
  >;
}
