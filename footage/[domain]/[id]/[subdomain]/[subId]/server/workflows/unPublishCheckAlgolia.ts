import { type CollxInClipAlgolia } from 'documents/clip';
import type { CollxInCollxAlgolia } from 'documents/collection';
import type { FRN, ID } from 'documents/definitions';
import type { ServerActionResponse } from 'hooks/server';
import { redirect } from 'next/navigation';
import { normalizeFrn } from 'utils/helpers';
import {
  removeCollxFromClipInAlgolia,
  removeCollxFromCollxInAlgolia,
  removeModelFromClipInAlgolia,
} from '../../data/algolia';
import { getParentClipFromAlgolia } from '../../data/algolia/clips';
import { getParentCollxFromAlgolia } from '../../data/algolia/collections';
import { UnPublishActionPayload } from '../actions';
import { AlgoliaCheckData } from './publishCheckAlgolia';

export default async function unPublishCheckAlgolia({
  domain,
  id,
  subdomain,
  subId,
}: UnPublishActionPayload): Promise<ServerActionResponse<AlgoliaCheckData>> {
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
          return unPublishCheckClipInCollx();
        case 'collx-in-collx':
          return unPublishCheckCollxInCollx(id, subId);
        default:
          redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // ditto
      }
    }
    case 'model':
      return {
        subtype: 'success',
        message: 'Models in Algolia have no relations.', // See discussion at /documents/model.
      };
    case 'scene':
      return {
        subtype: 'success',
        message: 'Scenes in Algolia have no relations.',
      };
    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404.
  }
}

async function unPublishCheckCollxInClip(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse<Readonly<{ frn: CollxInClipAlgolia }>>> {
  try {
    // 1. Look in Algolia
    // In this workflow, due to Algolia's slow job queues, we start by seeing if a delete is really required.
    const existingClip = await getParentClipFromAlgolia(id);
    if (!existingClip.collections?.includes(normalizeFrn(subId, 'group')))
      return {
        subtype: 'success',
        message: 'Unpublished',
        data: Object.freeze({}),
      } as Extract<
        ServerActionResponse<Readonly<{ frn: CollxInClipAlgolia }>>,
        { subtype: 'success' }
      >;

    // 2. Un-publish
    // Now, if needed, we go ahead and un-publish.
    const taskId = await removeCollxFromClipInAlgolia({ id, subId });

    return {
      subtype: 'timeout',
      message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
    } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
  } catch (error) {
    if ((error as Error).message.startsWith('The parent document'))
      return {
        subtype: 'error',
        message: (error as Error).message,
      } as Extract<ServerActionResponse, { subtype: 'error' }>;

    throw error;
  }
}

async function unPublishCheckModelInClip(
  id: ID,
  subId: ID,
): Promise<
  ServerActionResponse<
    Readonly<{
      frn: FRN;
      age: 'See clip composite.';
      ethnicity: 'See clip composite.';
      gender: 'See clip composite.';
      keywords: 'See clip composite.';
    }>
  >
> {
  try {
    // 1. Look in Algolia
    // In this workflow, due to Algolia's slow job queues, we start by seeing if a delete is really required.
    const existingClip = await getParentClipFromAlgolia(id);
    if (!existingClip.models?.includes(subId))
      return {
        subtype: 'success',
        message: 'Unpublished',
        data: Object.freeze({}),
      } as Extract<
        ServerActionResponse<
          Readonly<{
            frn: FRN;
            age: 'See clip composite.';
            ethnicity: 'See clip composite.';
            gender: 'See clip composite.';
            keywords: 'See clip composite.';
          }>
        >,
        { subtype: 'success' }
      >;

    // 2. Un-publish
    // Now, if needed, we go ahead and un-publish.
    const taskId = await removeModelFromClipInAlgolia({ id, subId });

    return {
      subtype: 'timeout',
      message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
    } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
  } catch (error) {
    if ((error as Error).message.startsWith('The parent document'))
      return {
        subtype: 'error',
        message: (error as Error).message,
      } as Extract<ServerActionResponse, { subtype: 'error' }>;

    throw error;
  }
}

async function unPublishCheckClipInCollx(): Promise<ServerActionResponse> {
  // There is no Clip–Collx relation in Algolia (but there is a Collx–Clip).
  return {
    subtype: 'success',
    message: 'Unpublished',
    data: Object.freeze({}),
  } as Extract<ServerActionResponse, { subtype: 'success' }>;
}

async function unPublishCheckCollxInCollx(
  id: ID,
  subId: ID,
): Promise<ServerActionResponse<Readonly<CollxInCollxAlgolia>>> {
  try {
    // 1. Look in Algolia
    // In this workflow, due to Algolia's slow job queues, we start by seeing if a delete is really required.
    const collxFromAlgolia = await getParentCollxFromAlgolia(id);
    if (
      !collxFromAlgolia.relatedCollections?.find(
        ({ frn }) => frn === normalizeFrn(subId, 'group'),
      )
    )
      return {
        subtype: 'success',
        message: 'Unpublished',
        data: Object.freeze({}),
      } as Extract<
        ServerActionResponse<Readonly<CollxInCollxAlgolia>>,
        { subtype: 'success' }
      >;

    // 2. Un-publish
    // Now, if needed, we go ahead and publish.
    const taskId = await removeCollxFromCollxInAlgolia({
      id,
      subId,
      collxFromAlgolia,
    });

    return {
      subtype: 'timeout',
      message: `Waiting on Algolia job queues (task ID ${taskId}); try again in a few minutes.`,
    } as Extract<ServerActionResponse, { subtype: 'timeout' }>;
  } catch (error) {
    if ((error as Error).message.startsWith('The parent document'))
      return {
        subtype: 'error',
        message: (error as Error).message,
      } as Extract<ServerActionResponse, { subtype: 'error' }>;

    throw error;
  }
}
