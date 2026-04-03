'use server';

import type { ServerActionResponse } from 'hooks/server';
import { actionFunctionWrapper } from 'hooks/server/actions';
import type { DynamParams } from '../page';
import {
  type AlgoliaCheckData,
  type DdbCheckData,
  type KeystoneCheckData,
  publishCheckAlgolia,
  publishCheckDdb,
  publishCheckKeystone,
  unPublishCheckAlgolia,
  unPublishCheckDdb,
  unPublishCheckKeystone,
} from './workflows';

export type PublishActionPayload = DynamParams;
export type UnPublishActionPayload = DynamParams;

export async function keystonePublishAction(
  params: PublishActionPayload,
): Promise<ServerActionResponse<KeystoneCheckData>> {
  const publishCheckWithParams = publishCheckKeystone.bind(null, params);
  return actionFunctionWrapper<KeystoneCheckData>(publishCheckWithParams);
}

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

export async function keystoneUnPublishAction(
  params: UnPublishActionPayload,
): Promise<ServerActionResponse<KeystoneCheckData>> {
  const unPublishCheckWithParams = unPublishCheckKeystone.bind(null, params);
  return actionFunctionWrapper<KeystoneCheckData>(unPublishCheckWithParams);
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
