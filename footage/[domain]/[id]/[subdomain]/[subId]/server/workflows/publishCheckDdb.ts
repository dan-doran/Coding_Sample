import type { CollxInClipDdb, ModelInClipDdb } from 'documents/clip';
import type { ClipInCollxDdb, CollxInCollxDdb } from 'documents/collection';

import type { ID } from 'documents/definitions';
import type { ClipInSceneDdb } from 'documents/scene';
import { type ServerActionResponse } from 'hooks/server';
import { redirect } from 'next/navigation';
import {
  addClipToCollxInDdb,
  addClipToSceneInDdb,
  addCollxToClipInDdb,
  addCollxToCollxInDdb,
  addModelToClipInDdb,
} from '../../data/ddb';
import type { PublishActionPayload } from '../actions';

export type DdbCheckData =
  | Readonly<CollxInClipDdb>
  | Readonly<ModelInClipDdb>
  | Readonly<ClipInCollxDdb>
  | Readonly<CollxInCollxDdb>
  | Readonly<ClipInSceneDdb>;

export default async function publishCheckDdb({
  domain,
  id,
  subdomain,
  subId,
}: PublishActionPayload): Promise<ServerActionResponse<DdbCheckData>> {
  switch (domain) {
    case 'clip': {
      switch (subdomain) {
        case 'collx-in-clip':
          return publishCheckCollxInClip(id, subId);
        case 'model-in-clip':
          return publishCheckModelInClip(id, subId);
        default:
          redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // Will trigger Subdomain-level 404.
      }
    }

    case 'collection': {
      switch (subdomain) {
        case 'clip-in-collx':
          return publishCheckClipInCollx(id, subId);
        case 'collx-in-collx':
          return publishCheckCollxInCollx(id, subId);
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
          return publishCheckClipInScene(id, subId);
        default:
          redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // ditto
      }
    }

    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404.
  }
}

async function publishCheckCollxInClip(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse<CollxInClipDdb>> {
  // 1. Check
  // Zod did its thing on the main documents. (However, user can review related data in UI.)

  // 2. Publish
  const collxInClipFromDdb = await addCollxToClipInDdb({ id, subId });

  return {
    subtype: 'success',
    message: 'Success',
    data: Object.freeze(collxInClipFromDdb),
  } as Extract<ServerActionResponse<CollxInClipDdb>, { subtype: 'success' }>;
}

async function publishCheckModelInClip(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse<ModelInClipDdb>> {
  // 1. Check
  // Zod did its thing on the main documents. (However, user can review related data in UI.)

  // 2. Publish
  const modelInClipFromDdb = await addModelToClipInDdb({ id, subId });

  return {
    subtype: 'success',
    message: 'Success',
    data: Object.freeze(modelInClipFromDdb),
  } as Extract<ServerActionResponse<ModelInClipDdb>, { subtype: 'success' }>;
}

async function publishCheckCollxInCollx(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse<CollxInCollxDdb>> {
  // 1. Check
  // Zod did its thing on the main documents. (However, user can review related data in UI.)

  // 2. Publish
  const collxInCollxFromDdb = await addCollxToCollxInDdb({
    id,
    subId,
  });

  return {
    subtype: 'success',
    message: 'Success',
    data: Object.freeze(collxInCollxFromDdb),
  } as Extract<ServerActionResponse<CollxInCollxDdb>, { subtype: 'success' }>;
}

async function publishCheckClipInCollx(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse<ClipInSceneDdb>> {
  // 1. Check
  // Zod did its thing on the main documents. (However, user can review related data in UI.)

  // 2. Publish
  const clipInCollxFromDdb = await addClipToCollxInDdb({
    id,
    subId,
  });

  return {
    subtype: 'success',
    message: 'Success',
    data: Object.freeze(clipInCollxFromDdb),
  } as Extract<ServerActionResponse<ClipInCollxDdb>, { subtype: 'success' }>;
}

async function publishCheckClipInScene(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse<ClipInSceneDdb>> {
  // 1. Check
  // Zod did its thing on the main documents. (However, user can review related data in UI.)

  // 2. Publish
  const clipInSceneFromDdb = await addClipToSceneInDdb({
    id,
    subId,
  });

  return {
    subtype: 'success',
    message: 'Success',
    data: Object.freeze(clipInSceneFromDdb),
  } as Extract<ServerActionResponse<ClipInSceneDdb>, { subtype: 'success' }>;
}
