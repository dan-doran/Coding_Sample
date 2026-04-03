'use client';

import { initialActionState } from 'hooks/server';
import { ColHeader, RelationCol } from 'publish-tables/components';
import { startTransition, useActionState, useEffect } from 'react';
import type { SubDynamParams } from '../page';
import { ddbRemoveAction, type RemoveActionPayload } from '../server/actions';

interface DdbProps extends SubDynamParams {}

export default function DdbRemove(props: DdbProps) {
  // Try to publish on page load.
  useEffect(() => {
    handleRetry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const removeWithParams = ddbRemoveAction.bind(
    null,
    props as RemoveActionPayload,
  );
  const [state, dispatch, pending] = useActionState(
    removeWithParams,
    initialActionState,
  );

  const handleRetry = () => {
    if (pending) return;
    startTransition(() => dispatch());
  };

  return (
    <RelationCol state={state} {...props}>
      <ColHeader
        handleRetry={handleRetry}
        pending={pending}
        title={'Reports'}
        info={'Archived in DynamoDB.'}
      />
    </RelationCol>
  );
}
