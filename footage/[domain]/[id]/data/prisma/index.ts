import { redirect } from 'next/navigation';
import type { DynamParams } from '../../page';
import { getClipPublishedAt, isClipApproved } from './clips';
import { getCollxPublishedAt, isCollectionApproved } from './collections';
import { getModelPublishedAt, isModelApproved } from './models';
import { getScenePublishedAt, isSceneApproved } from './scenes';

export { setClipPublishedAt } from './clips';
export { setCollectionPublishedAt } from './collections';
export { setModelPublishedAt } from './models';
export { setScenePublishedAt } from './scenes';

export async function getIsApproved({
  domain,
  id,
}: DynamParams): Promise<boolean> {
  switch (domain) {
    case 'clip':
      return isClipApproved(id);
    case 'collection':
      return isCollectionApproved(id);
    case 'model':
      return isModelApproved(id);
    case 'scene':
      return isSceneApproved(id);
    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404'
  }
}

export async function getPublishedAt({
  domain,
  id,
}: DynamParams): Promise<Date | undefined> {
  switch (domain) {
    case 'clip':
      return getClipPublishedAt(id);
    case 'collection':
      return getCollxPublishedAt(id);
    case 'model':
      return getModelPublishedAt(id);
    case 'scene':
      return getScenePublishedAt(id);
    default:
      redirect(`/publish-tables/footage/${domain}`); // Will trigger Domain-level 404'
  }
}

export type { CollectionFromPrisma } from 'forms/footage/collection/[id]/data/prisma';
export { getCollection } from 'forms/footage/collection/[id]/data/prisma';
export type { SceneFromPrisma } from 'forms/footage/scene/[id]/data/prisma';
export { getScene } from 'forms/footage/scene/[id]/data/prisma';
export type { ClipFromPrisma } from 'forms/footage/clip/[id]/data/prisma';
export { getClip } from 'forms/footage/clip/[id]/data/prisma';
export type { ModelFromPrisma } from 'forms/footage/model/[id]/data/prisma';
export { getModel } from 'forms/footage/model/[id]/data/prisma';
