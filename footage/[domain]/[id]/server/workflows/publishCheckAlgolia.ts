import { clipAlgolia, type ClipAlgolia } from 'documents/clip';
import {
  collectionAlgolia,
  type CollectionAlgolia,
} from 'documents/collection';
import type { ID } from 'documents/definitions';
import { modelAlgolia, type ModelAlgolia } from 'documents/model';
import { sceneAlgolia, type SceneAlgolia } from 'documents/scene';
import type { ServerActionResponse } from 'hooks/server';
import { redirect } from 'next/navigation';
import type { ZodFormattedError } from 'zod';
import {
  getClipFromAlgolia,
  getCollxFromAlgolia,
  getModelFromAlgolia,
  getSceneFromAlgolia,
  upsertClipToAlgolia,
  upsertCollxToAlgolia,
  upsertModelToAlgolia,
  upsertSceneToAlgolia,
} from '../../data/algolia';
import { getClip, getCollection, getModel, getScene } from '../../data/prisma';
import type { PublishActionPayload } from '../actions';

export type AlgoliaCheckData =
  | Readonly<ClipAlgolia | ZodFormattedError<ClipAlgolia>>
  | Readonly<CollectionAlgolia | ZodFormattedError<CollectionAlgolia>>
  | Readonly<ModelAlgolia | ZodFormattedError<ModelAlgolia>>
  | Readonly<SceneAlgolia | ZodFormattedError<SceneAlgolia>>;

export default async function publishCheckAlgolia({
  domain,
  id,
}: PublishActionPayload): Promise<ServerActionResponse<AlgoliaCheckData>> {
  switch (domain) {
    case 'clip':
      return publishCheckClip(id);
    case 'collection':
      return publishCheckCollx(id);
    case 'model':
      return publishCheckModel(id);
    case 'scene':
      return publishCheckScene(id);
    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404.
  }
}

async function publishCheckClip(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<ClipAlgolia | ZodFormattedError<ClipAlgolia>>>
> {
  // 1. Look in Algolia
  // In this workflow, due to Algolia's slow job queues, we start by seeing if an update is really required.
  const existingClip = await getClipFromAlgolia(id);

  // 2. Check
  const result = await getClip(id, true);
  const clip = clipAlgolia.safeParse(result);
  if (clip.error)
    return {
      subtype: 'success',
      message: 'Transformation Error(s)',
      data: Object.freeze(clip.error.format()),
    } as Extract<
      ServerActionResponse<Readonly<ZodFormattedError<ClipAlgolia>>>,
      { subtype: 'success' }
    >;

  // 3. Publish
  // Now, if justified, we go ahead and publish.
  if (documentsExistAndMatch(existingClip, clip.data))
    // Job already done.
    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(existingClip),
    } as Extract<
      ServerActionResponse<Readonly<ClipAlgolia>>,
      { subtype: 'success' }
    >;

  const taskId = await upsertClipToAlgolia(clip.data, existingClip);

  return {
    subtype: 'timeout',
    message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
  } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
}

async function publishCheckCollx(
  id: ID,
): Promise<
  ServerActionResponse<
    Readonly<CollectionAlgolia | ZodFormattedError<CollectionAlgolia>>
  >
> {
  // 1. Look in Algolia
  // In this workflow, due to Algolia's slow job queues, we start by seeing if an update is really required.
  const existingCollection = await getCollxFromAlgolia(id);

  // 2. Check
  const result = await getCollection(id, true);
  const collection = collectionAlgolia.safeParse(result);
  if (collection.error)
    return {
      subtype: 'success',
      message: 'Transformation Error(s)',
      data: Object.freeze(collection.error.format()),
    } as Extract<
      ServerActionResponse<Readonly<ZodFormattedError<CollectionAlgolia>>>,
      { subtype: 'success' }
    >;

  // 3. Publish
  // Now, if justified, we go ahead and publish.
  if (documentsExistAndMatch(existingCollection, collection.data)) {
    // Job already done.
    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(existingCollection),
    } as Extract<
      ServerActionResponse<Readonly<CollectionAlgolia>>,
      { subtype: 'success' }
    >;
  }

  const taskId = await upsertCollxToAlgolia(collection.data);

  return {
    subtype: 'timeout',
    message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
  } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
}

async function publishCheckModel(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<ModelAlgolia | ZodFormattedError<ModelAlgolia>>>
> {
  // 1. Look in Algolia
  // In this workflow, due to Algolia's slow job queues, we start by seeing if an update is really required.
  const existingModel = await getModelFromAlgolia(id);

  // 2. Check
  const result = await getModel(id);
  const model = modelAlgolia.safeParse(result);
  if (model.error)
    return {
      subtype: 'success',
      message: 'Transformation Error(s)',
      data: Object.freeze(model.error.format()),
    } as Extract<
      ServerActionResponse<Readonly<ZodFormattedError<ModelAlgolia>>>,
      { subtype: 'success' }
    >;

  // 3. Publish
  // Now, if justified, we go ahead and publish.
  if (documentsExistAndMatch(existingModel, model.data)) {
    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(existingModel),
    } as Extract<
      ServerActionResponse<Readonly<ModelAlgolia>>,
      { subtype: 'success' }
    >;
  }

  const taskId = await upsertModelToAlgolia(model.data);

  return {
    subtype: 'timeout',
    message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
  } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
}

async function publishCheckScene(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<SceneAlgolia | ZodFormattedError<SceneAlgolia>>>
> {
  // 1. Look in Algolia
  // In this workflow, due to Algolia's slow job queues, we start by seeing if an update is really required.
  const existingScene = await getSceneFromAlgolia(id);

  // 2. Check
  const result = await getScene(id, true);
  const scene = sceneAlgolia.safeParse(result);
  if (scene.error)
    return {
      subtype: 'success',
      message: 'Transformation Error(s)',
      data: Object.freeze(scene.error.format()),
    } as Extract<
      ServerActionResponse<Readonly<ZodFormattedError<SceneAlgolia>>>,
      { subtype: 'success' }
    >;

  // 3. Publish
  // Now, if justified, we go ahead and publish.
  if (documentsExistAndMatch(existingScene, scene.data)) {
    return {
      subtype: 'success',
      message: 'Success',
      data: Object.freeze(existingScene),
    } as Extract<
      ServerActionResponse<Readonly<SceneAlgolia>>,
      { subtype: 'success' }
    >;
  }

  const taskId = await upsertSceneToAlgolia(scene.data);

  return {
    subtype: 'timeout',
    message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
  } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
}

/**
 * Because Algolia rearranges the documents put there, here we sort the keys, before JSON-comparing.
 */
export function documentsExistAndMatch(
  algolia?: Partial<
    ClipAlgolia | CollectionAlgolia | ModelAlgolia | SceneAlgolia
  >,
  zod?: Partial<ClipAlgolia | CollectionAlgolia | ModelAlgolia | SceneAlgolia>,
): boolean {
  // console.debug('alg', JSON.stringify(algolia));
  // console.debug('zod', JSON.stringify(zod));
  if (!algolia || !zod) return false;

  const objA = structuredClone(algolia);
  const objB = structuredClone(zod);
  if ('performanceRank' in algolia) {
    // These fields do not have to match; they are updated from time to time by an outside system.
    delete (objA as Partial<ClipAlgolia>).performanceRank;
    delete (objA as Partial<ClipAlgolia>).performanceRankB;
    delete (objA as Partial<ClipAlgolia>).lightbox;
    delete (objB as Partial<ClipAlgolia>).performanceRank;
    delete (objB as Partial<ClipAlgolia>).performanceRankB;
    delete (objB as Partial<ClipAlgolia>).lightbox;
  }
  if ('relatedCollections' in algolia) {
    // Relations are handled independently from main record.
    delete (objA as Partial<CollectionAlgolia>).relatedCollections;
    delete (objB as Partial<CollectionAlgolia>).relatedCollections;
  }

  // const test =
  return (
    JSON.stringify(Object.fromEntries(Object.entries(objA).sort())) ===
    JSON.stringify(Object.fromEntries(Object.entries(objB).sort()))
  );
  // console.debug({ test });
  // return test;
}
