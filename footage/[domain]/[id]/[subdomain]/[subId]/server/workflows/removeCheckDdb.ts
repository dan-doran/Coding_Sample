import type { CollxInClipDdb, ModelInClipDdb } from 'documents/clip';
import type { ClipInCollxDdb, CollxInCollxDdb } from 'documents/collection';
import type { ID } from 'documents/definitions';
import type { ClipInSceneDdb } from 'documents/scene';
import { type ServerActionResponse } from 'hooks/server';
import { redirect } from 'next/navigation';
import {
  addCollxToClipInDdb,
  removeClipFromCollxInDdb,
  removeClipFromSceneInDdb,
  removeCollxFromCollxInDdb,
  removeModelFromClipInDdb,
} from '../../data/ddb';
import type { RemoveActionPayload } from '../actions';

export type DdbCheckData =
  | Readonly<CollxInClipDdb>
  | Readonly<ModelInClipDdb>
  | Readonly<ClipInCollxDdb>
  | Readonly<CollxInCollxDdb>
  | Readonly<ClipInSceneDdb>;

/**
 * Not going to any great lengths here, as I don't think action is critical--simply retrying to remove on each request.
 * May make more robust later.
 */
export default async function removeCheckDdb({
  domain,
  id,
  subdomain,
  subId,
}: RemoveActionPayload): Promise<ServerActionResponse> {
  switch (domain) {
    case 'clip': {
      switch (subdomain) {
        case 'collx-in-clip':
          return removeCheckCollxInClip(id, subId);
        case 'model-in-clip':
          return removeCheckModelInClip(id, subId);
        default:
          redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // Will trigger Subdomain-level 404.
      }
    }

    case 'collection': {
      switch (subdomain) {
        case 'clip-in-collx':
          return removeCheckClipInCollx(id, subId);
        case 'collx-in-collx':
          return removeCheckCollxInCollx(id, subId);
        default:
          redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // ditto
      }
    }

    case 'model': {
      return {
        subtype: 'success',
        message: 'No Models in DDB.',
      };
    }

    case 'scene': {
      switch (subdomain) {
        case 'clip-in-scene':
          return removeCheckClipInScene(id, subId);
        default:
          redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // ditto
      }
    }

    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404.
  }
}

async function removeCheckCollxInClip(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse> {
  await addCollxToClipInDdb({ id, subId });

  return {
    subtype: 'success',
    message: 'Removed',
    data: Object.freeze({}),
  } as Extract<ServerActionResponse, { subtype: 'success' }>;
}

async function removeCheckModelInClip(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse> {
  await removeModelFromClipInDdb({ id, subId });

  return {
    subtype: 'success',
    message: 'Removed',
    data: Object.freeze({}),
  } as Extract<ServerActionResponse, { subtype: 'success' }>;
}

async function removeCheckCollxInCollx(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse> {
  await removeCollxFromCollxInDdb({
    id,
    subId,
  });

  return {
    subtype: 'success',
    message: 'Removed',
    data: Object.freeze({}),
  } as Extract<ServerActionResponse, { subtype: 'success' }>;
}

async function removeCheckClipInCollx(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse> {
  await removeClipFromCollxInDdb({
    id,
    subId,
  });

  return {
    subtype: 'success',
    message: 'Removed',
    data: Object.freeze({}),
  } as Extract<ServerActionResponse, { subtype: 'success' }>;
}

async function removeCheckClipInScene(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse> {
  await removeClipFromSceneInDdb({
    id,
    subId,
  });

  return {
    subtype: 'success',
    message: 'Removed',
    data: Object.freeze({}),
  } as Extract<ServerActionResponse, { subtype: 'success' }>;
}
