import { type ClipReady, clipReady } from 'documents/clip';
import { collectionReady, type CollectionReady } from 'documents/collection';

import type { ID } from 'documents/definitions';
import { modelReady, type ModelReady } from 'documents/model';
import { type SceneReady, sceneReady } from 'documents/scene';
import type { ServerActionResponse } from 'hooks/server';
import { redirect } from 'next/navigation';
import { type ZodFormattedError } from 'zod';
import {
  type ClipFromPrisma,
  type CollectionFromPrisma,
  type ModelFromPrisma,
  type SceneFromPrisma,
  setClipPublishedAt,
  setCollectionPublishedAt,
  setModelPublishedAt,
  setScenePublishedAt,
} from '../../data/prisma';
import type { PublishActionPayload } from '../actions';

export type ClipCheckData = Record<
  keyof ClipFromPrisma,
  { result: ClipFromPrisma[keyof ClipFromPrisma]; errors?: string[] }
>;
export type CollectionCheckData = Record<
  keyof CollectionFromPrisma,
  {
    result: CollectionFromPrisma[keyof CollectionFromPrisma];
    errors?: string[];
  }
>;
export type ModelCheckData = Record<
  keyof ModelFromPrisma,
  { result: ModelFromPrisma[keyof ModelFromPrisma]; errors?: string[] }
>;
export type SceneCheckData = Record<
  keyof SceneFromPrisma,
  { result: SceneFromPrisma[keyof SceneFromPrisma]; errors?: string[] }
>;

export type KeystoneCheckData =
  | Readonly<ClipCheckData>
  | Readonly<CollectionCheckData>
  | Readonly<ModelCheckData>
  | Readonly<SceneCheckData>;

export default async function publishCheckKeystone({
  domain,
  id,
}: PublishActionPayload): Promise<ServerActionResponse<KeystoneCheckData>> {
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
): Promise<ServerActionResponse<Readonly<ClipCheckData>>> {
  // 1. Publish
  // We're going to publish first to save a network roundtrip (in case of success). In this workflow, we don't really
  // have anything to do except set the `publishedAt` date.
  const result = await setClipPublishedAt(id, new Date());

  // 2. Check
  const clip = clipReady.safeParse(result);

  // if (clip.error) {
  //   // Roll back
  //   await setClipPublishedAt(id, null);
  // } // Nice, but not worth it (users could mess things up in Clip Management).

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

async function publishCheckCollx(
  id: ID,
): Promise<ServerActionResponse<Readonly<CollectionCheckData>>> {
  // 1. Publish
  // We're going to publish first to save a network roundtrip (in case of success). In this workflow, we don't really
  // have anything to do except set the `publishedAt` date.
  const result = await setCollectionPublishedAt(id, new Date());

  // 2. Check
  const collection = collectionReady.safeParse(result);

  // if (collection.error) {
  //   // Roll back
  //   await setCollectionPublishedAt(id, null);
  // } // Nice, but not worth it (creative users could mess things up in Collection Management).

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

async function publishCheckModel(
  id: ID,
): Promise<ServerActionResponse<Readonly<ModelCheckData>>> {
  // 1. Publish
  // We're going to publish first to save a network roundtrip (in case of success). In this workflow, we don't really
  // have anything to do except set the `publishedAt` date.
  const result = await setModelPublishedAt(id, new Date());

  // 2. Check
  const model = modelReady.safeParse(result);

  // if (model.error) {
  //   // Roll back
  //   await setModelPublishedAt(id, null);
  // } // Nice, but not worth it (users could mess things up in Model Management).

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

async function publishCheckScene(
  id: ID,
): Promise<ServerActionResponse<Readonly<SceneCheckData>>> {
  // 1. Publish
  // We're going to publish first to save a network roundtrip (in case of success). In this workflow, we don't really
  // have anything to do except set the `publishedAt` date.
  const result = await setScenePublishedAt(id, new Date());

  // 2. Check
  const scene = sceneReady.safeParse(result);

  // if (scene.error) {
  //   // Roll back
  //   await setScenePublishedAt(id, null);
  // } // Nice, but not worth it (users could mess things up in Scene Management).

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

export function collateValidationErrors(
  result:
    | ClipFromPrisma
    | CollectionFromPrisma
    | ModelFromPrisma
    | SceneFromPrisma,
  errorObj?: ZodFormattedError<
    ClipReady | CollectionReady | ModelReady | SceneReady
  >,
): KeystoneCheckData {
  const collation = Object.fromEntries(
    Object.entries(result).map(([key, value]) => [key, { result: value }]),
  ) as KeystoneCheckData;

  if (errorObj) {
    for (const key in errorObj) {
      if (key === '_errors') continue;
      collation[key as keyof KeystoneCheckData]['errors'] = (
        errorObj[key as keyof typeof errorObj] as Extract<
          typeof errorObj,
          { _errors: string[] }
        >
      )?._errors;
    }
  }

  return collation;
}
