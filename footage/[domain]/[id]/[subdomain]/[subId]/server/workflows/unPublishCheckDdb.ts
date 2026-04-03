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
import type { UnPublishActionPayload } from '../actions';

export type DdbCheckData =
  | Readonly<CollxInClipDdb>
  | Readonly<ModelInClipDdb>
  | Readonly<ClipInCollxDdb>
  | Readonly<CollxInCollxDdb>
  | Readonly<ClipInSceneDdb>;

export default async function unPublishCheckDdb({
  domain,
  id,
  subdomain,
  subId,
}: UnPublishActionPayload): Promise<ServerActionResponse<DdbCheckData>> {
  switch (domain) {
    case 'clip': {
      switch (subdomain) {
        case 'collx-in-clip':
          return unPublishCheckCollxInClip(id, subId);
        case 'model-in-clip':
          return unPublishCheckModelInClip(id, subId);
        default:
          redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // Will trigger Subdomain-level 404.
      }
    }

    case 'collection': {
      switch (subdomain) {
        case 'clip-in-collx':
          return unPublishCheckClipInCollx(id, subId);
        case 'collx-in-collx':
          return unPublishCheckCollxInCollx(id, subId);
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
          return unPublishCheckClipInScene(id, subId);
        default:
          redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // ditto
      }
    }

    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404.
  }
}

async function unPublishCheckCollxInClip(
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

async function unPublishCheckModelInClip(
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

async function unPublishCheckCollxInCollx(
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

async function unPublishCheckClipInCollx(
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

async function unPublishCheckClipInScene(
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
