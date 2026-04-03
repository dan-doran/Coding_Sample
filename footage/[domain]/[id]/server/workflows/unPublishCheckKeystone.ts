import { type ClipReady, clipReady } from 'documents/clip';
import { collectionReady, type CollectionReady } from 'documents/collection';

import type { ID } from 'documents/definitions';
import { modelReady, type ModelReady } from 'documents/model';
import { type SceneReady, sceneReady } from 'documents/scene';
import type { ServerActionResponse } from 'hooks/server';
import { redirect } from 'next/navigation';
import { type ZodFormattedError } from 'zod';
import { getClip, getCollection, getModel, getScene } from '../../data/prisma';
import type { PublishActionPayload } from '../actions';
import {
  ClipCheckData,
  collateValidationErrors,
  CollectionCheckData,
  KeystoneCheckData,
  ModelCheckData,
  SceneCheckData,
} from './publishCheckKeystone';

export default async function unPublishCheckKeystone({
  domain,
  id,
}: PublishActionPayload): Promise<ServerActionResponse<KeystoneCheckData>> {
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
): Promise<ServerActionResponse<Readonly<ClipCheckData>>> {
  // 1. Un-publish
  // We don't have anything to do here, in the Keystone workflow.
  const result = await getClip(id);

  // 2. Check
  const clip = clipReady.safeParse(result);

  return {
    subtype: 'success',
    message: clip.success ? 'Success' : 'Validation Error(s)',
    data: Object.freeze(
      collateValidationErrors(
        result,
        clip.error?.format() as ZodFormattedError<ClipReady>,
      ),
    ),
  } as Extract<
    ServerActionResponse<Readonly<ClipCheckData>>,
    { subtype: 'success' }
  >;
}

async function unPublishCheckCollx(
  id: ID,
): Promise<ServerActionResponse<Readonly<CollectionCheckData>>> {
  // 1. Un-publish
  // We don't have anything to do here, in this workflow.
  const result = await getCollection(id);

  // 2. Check
  const collection = collectionReady.safeParse(result);

  return {
    subtype: 'success',
    message: collection.success ? 'Success' : 'Validation Error(s)',
    data: Object.freeze(
      collateValidationErrors(
        result,
        collection.error?.format() as ZodFormattedError<CollectionReady>,
      ),
    ),
  } as Extract<
    ServerActionResponse<Readonly<CollectionCheckData>>,
    { subtype: 'success' }
  >;
}

async function unPublishCheckModel(
  id: ID,
): Promise<ServerActionResponse<Readonly<ModelCheckData>>> {
  // 1. Un-publish
  // We don't have anything to do here, in this workflow.
  const result = await getModel(id);

  // 2. Check
  const model = modelReady.safeParse(result);

  return {
    subtype: 'success',
    message: model.success ? 'Success' : 'Validation Error(s)',
    data: Object.freeze(
      collateValidationErrors(
        result,
        model.error?.format() as ZodFormattedError<ModelReady>,
      ),
    ),
  } as Extract<
    ServerActionResponse<Readonly<ModelCheckData>>,
    { subtype: 'success' }
  >;
}

async function unPublishCheckScene(
  id: ID,
): Promise<ServerActionResponse<Readonly<SceneCheckData>>> {
  // 1. Un-publish
  // We don't have anything to do here, in this workflow.
  const result = await getScene(id);

  // 2. Check
  const scene = sceneReady.safeParse(result);

  return {
    subtype: 'success',
    message: scene.success ? 'Success' : 'Validation Error(s)',
    data: Object.freeze(
      collateValidationErrors(
        result,
        scene.error?.format() as ZodFormattedError<SceneReady>,
      ),
    ),
  } as Extract<
    ServerActionResponse<Readonly<SceneCheckData>>,
    { subtype: 'success' }
  >;
}
