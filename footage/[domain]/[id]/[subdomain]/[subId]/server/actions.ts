'use server';

import type { ServerActionResponse } from 'hooks/server';
import { actionFunctionWrapper } from 'hooks/server/actions';
import type { SubDynamParams } from '../page';
import {
  type AlgoliaCheckData,
  type DdbCheckData,
  publishCheckAlgolia,
  publishCheckDdb,
  removeCheckDdb,
  unPublishCheckAlgolia,
  unPublishCheckDdb,
} from './workflows';

export type PublishActionPayload = SubDynamParams;
export type UnPublishActionPayload = SubDynamParams;
export type RemoveActionPayload = SubDynamParams;

export async function algoliaPublishAction(
  params: PublishActionPayload,
): Promise<ServerActionResponse<AlgoliaCheckData>> {
  const publishCheckWithParams = publishCheckAlgolia.bind(null, params);
  return actionFunctionWrapper<AlgoliaCheckData>(publishCheckWithParams);
}

export async function ddbPublishAction(
  params: PublishActionPayload,
): Promise<ServerActionResponse<DdbCheckData>> {
  const publishCheckWithParams = publishCheckDdb.bind(null, params);
  return actionFunctionWrapper<DdbCheckData>(publishCheckWithParams);
}

export async function algoliaUnPublishAction(
  params: UnPublishActionPayload,
): Promise<ServerActionResponse<AlgoliaCheckData>> {
  const unPublishCheckWithParams = unPublishCheckAlgolia.bind(null, params);
  return actionFunctionWrapper<AlgoliaCheckData>(unPublishCheckWithParams);
}

export async function ddbUnPublishAction(
  params: UnPublishActionPayload,
): Promise<ServerActionResponse<DdbCheckData>> {
  const unPublishCheckWithParams = unPublishCheckDdb.bind(null, params);
  return actionFunctionWrapper<DdbCheckData>(unPublishCheckWithParams);
}

export async function ddbRemoveAction(
  params: RemoveActionPayload,
): Promise<ServerActionResponse> {
  const removeCheckWithParams = removeCheckDdb.bind(null, params);
  return actionFunctionWrapper(removeCheckWithParams);
}
