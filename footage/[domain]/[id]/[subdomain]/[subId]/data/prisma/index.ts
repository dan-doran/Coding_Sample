import { redirect } from 'next/navigation';
import {
  getClipPublishedAt,
  isClipApproved,
} from '../../../../data/prisma/clips';
import {
  getCollxPublishedAt,
  isCollectionApproved,
} from '../../../../data/prisma/collections';
import {
  getModelPublishedAt,
  isModelApproved,
} from '../../../../data/prisma/models';
import type { SubDynamParams } from '../../page';
import { isClipInCollx } from './clip-in-collx';
import { isClipInModel } from './clip-in-model';
import { isClipInScene } from './clip-in-scene';
import { isCollxInClip } from './collx-in-clip';
import { isCollxInCollx } from './collx-in-collx';
import { isModelInClip } from './model-in-clip';

export { isClipInCollx } from './clip-in-collx';
export { isClipInScene } from './clip-in-scene';
export { isCollxInClip } from './collx-in-clip';
export { isCollxInCollx } from './collx-in-collx';
export { isModelInClip } from './model-in-clip';

export async function getIsApproved({
  subdomain,
  subId,
  domain,
  id,
}: SubDynamParams): Promise<boolean> {
  switch (subdomain) {
    case 'clip-in-collx':
    case 'clip-in-model':
    case 'clip-in-scene':
      return isClipApproved(subId);
    case 'collx-in-clip':
    case 'collx-in-collx':
      return isCollectionApproved(subId);
    case 'model-in-clip':
      return isModelApproved(subId);
    default:
      redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // Will trigger Subdomain-level 404;
  }
}

export async function getPublishedAt({
  subdomain,
  subId,
  domain,
  id,
}: SubDynamParams): Promise<Date | undefined> {
  switch (subdomain) {
    case 'clip-in-collx':
    case 'clip-in-model':
    case 'clip-in-scene':
      return getClipPublishedAt(subId);
    case 'collx-in-clip':
    case 'collx-in-collx':
      return getCollxPublishedAt(subId);
    case 'model-in-clip':
      return getModelPublishedAt(subId);
    default:
      redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // Will trigger Subdomain-level 404;
  }
}

export async function getIsRelated({
  subdomain,
  subId,
  domain,
  id,
}: SubDynamParams): Promise<boolean> {
  switch (subdomain) {
    case 'clip-in-collx':
      return isClipInCollx({ id, subId });
    case 'clip-in-model':
      return isClipInModel({ id, subId });
    case 'clip-in-scene':
      return isClipInScene({ id, subId });
    case 'collx-in-clip':
      return isCollxInClip({ id, subId });
    case 'collx-in-collx':
      return isCollxInCollx({ id, subId });
    case 'model-in-clip':
      return isModelInClip({ id, subId });
    default:
      redirect(`/publish-tables/footage/${domain}/${id}/${subdomain}`); // Will trigger Subdomain-level 404;
  }
}
