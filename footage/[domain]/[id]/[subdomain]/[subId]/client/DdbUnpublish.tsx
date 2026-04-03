'use client';

import { initialActionState, type ServerActionResponse } from 'hooks/server';
import { ColHeader, RelationCol } from 'publish-tables/components';
import { startTransition, useActionState, useEffect } from 'react';
import type { SubDynamParams } from '../page';
import {
  ddbUnPublishAction,
  type UnPublishActionPayload,
} from '../server/actions';
import type { DdbCheckData } from '../server/workflows';

interface DdbProps extends SubDynamParams {}

export default function DdbUnpublish(props: DdbProps) {
  // Try to publish on page load.
  useEffect(() => {
    handleRetry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unPublishWithParams = ddbUnPublishAction.bind(
    null,
    props as UnPublishActionPayload,
  );
  const [state, dispatch, pending] = useActionState<
    ServerActionResponse<DdbCheckData>
  >(unPublishWithParams, initialActionState);

  const handleRetry = () => {
    if (pending) return;
    startTransition(() => dispatch());
  };

  return (
    <RelationCol<DdbCheckData> state={state} {...props}>
      <ColHeader
        handleRetry={handleRetry}
        pending={pending}
        title={'Reports'}
        info={'Archived in DynamoDB.'}
      />
    </RelationCol>
  );
}
