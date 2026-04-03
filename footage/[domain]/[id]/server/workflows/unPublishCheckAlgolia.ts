import { type ClipAlgolia } from 'documents/clip';
import { type CollectionAlgolia } from 'documents/collection';
import type { ID } from 'documents/definitions';
import { type ModelAlgolia } from 'documents/model';
import { type SceneAlgolia } from 'documents/scene';
import type { ServerActionResponse } from 'hooks/server';
import { redirect } from 'next/navigation';
import type { ZodFormattedError } from 'zod';
import {
  getClipFromAlgolia,
  getCollxFromAlgolia,
  getModelFromAlgolia,
  getSceneFromAlgolia,
} from '../../data/algolia';
import { removeClipFromAlgolia } from '../../data/algolia/clips';
import { removeCollxFromAlgolia } from '../../data/algolia/collections';
import { removeModelFromAlgolia } from '../../data/algolia/models';
import { removeSceneFromAlgolia } from '../../data/algolia/scenes';
import type { UnPublishActionPayload } from '../actions';
import { AlgoliaCheckData } from './publishCheckAlgolia';

export default async function unPublishCheckAlgolia({
  domain,
  id,
}: UnPublishActionPayload): Promise<ServerActionResponse<AlgoliaCheckData>> {
  switch (domain) {
    case 'clip':
      return unPublishCheckClip(id);
    case 'collection':
      return unPublishCheckCollx(id);
    case 'model':
      return unPublishCheckModel(id);
    case 'scene':
      return unPublishCheckScene(id);
    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404.
  }
}

async function unPublishCheckClip(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<ClipAlgolia | ZodFormattedError<ClipAlgolia>>>
> {
  // 1. Look in Algolia
  // In this workflow, due to Algolia's slow job queues, we start by seeing if a delete is really required.
  const existingClip = await getClipFromAlgolia(id);

  // 2. Un-publish
  // Now, if justified, we go ahead and un-publish.
  if (!existingClip)
    // Job already done.
    return {
      subtype: 'success',
      message: 'Unpublished',
      data: Object.freeze({}),
    } as Extract<
      ServerActionResponse<Readonly<ClipAlgolia>>,
      { subtype: 'success' }
    >;

  const taskId = await removeClipFromAlgolia(id);

  return {
    subtype: 'timeout',
    message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
  } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
}

async function unPublishCheckCollx(
  id: ID,
): Promise<
  ServerActionResponse<
    Readonly<CollectionAlgolia | ZodFormattedError<CollectionAlgolia>>
  >
> {
  // 1. Look in Algolia
  // In this workflow, due to Algolia's slow job queues, we start by seeing if a delete is really required.
  const existingCollection = await getCollxFromAlgolia(id);

  // 3. Un-publish
  // Now, if justified, we go ahead and un-publish.
  if (!existingCollection) {
    // Job already done.
    return {
      subtype: 'success',
      message: 'Unpublished',
      data: Object.freeze({}),
    } as Extract<
      ServerActionResponse<Readonly<CollectionAlgolia>>,
      { subtype: 'success' }
    >;
  }

  const taskId = await removeCollxFromAlgolia(id);

  return {
    subtype: 'timeout',
    message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
  } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
}

async function unPublishCheckModel(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<ModelAlgolia | ZodFormattedError<ModelAlgolia>>>
> {
  // 1. Look in Algolia
  // In this workflow, due to Algolia's slow job queues, we start by seeing if a delete is really required.
  const existingModel = await getModelFromAlgolia(id);

  // 3. Un-publish
  // Now, if justified, we go ahead and un-publish.
  if (!existingModel) {
    return {
      subtype: 'success',
      message: 'Unpublished',
      data: Object.freeze({}),
    } as Extract<
      ServerActionResponse<Readonly<ModelAlgolia>>,
      { subtype: 'success' }
    >;
  }

  const taskId = await removeModelFromAlgolia(id);

  return {
    subtype: 'timeout',
    message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
  } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
}

async function unPublishCheckScene(
  id: ID,
): Promise<
  ServerActionResponse<Readonly<SceneAlgolia | ZodFormattedError<SceneAlgolia>>>
> {
  // 1. Look in Algolia
  // In this workflow, due to Algolia's slow job queues, we start by seeing if a delete is really required.
  const existingScene = await getSceneFromAlgolia(id);

  // 3. Un-publish
  // Now, if justified, we go ahead and un-publish.
  if (!existingScene) {
    return {
      subtype: 'success',
      message: 'Unpublished',
      data: Object.freeze({}),
    } as Extract<
      ServerActionResponse<Readonly<SceneAlgolia>>,
      { subtype: 'success' }
    >;
  }

  const taskId = await removeSceneFromAlgolia(id);

  return {
    subtype: 'timeout',
    message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
  } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
}
