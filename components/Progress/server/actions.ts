'use server';

import { ID } from 'documents/definitions';
import type { ServerActionResponse } from 'hooks/server';
import { actionFunctionWrapper } from 'hooks/server/actions';
import { Domain, type SubDomain } from '../../helpers';
import type { CheckProgressData } from './workflows/checkProgress';
import checkProgress from './workflows/checkProgress';

export type PublishIngestItem =
  | {
      type?: 'main';
      operation: 'publish' | 'unpublish' | 'ingest';
      domain: Domain;
      id: ID;
    }
  | {
      type?: 'relation';
      operation: 'publish' | 'unpublish';
      domain: Domain;
      id: ID;
      subdomain: SubDomain;
      subId: ID;
    };
export interface CheckProgressPayload {
  toCheck: PublishIngestItem[];
}

export async function checkProgressAction(
  _: Awaited<ServerActionResponse<CheckProgressData>>,
  params: CheckProgressPayload,
): Promise<ServerActionResponse<CheckProgressData>> {
  const checkWithParams = checkProgress.bind(null, params);
  return actionFunctionWrapper(checkWithParams);
}
