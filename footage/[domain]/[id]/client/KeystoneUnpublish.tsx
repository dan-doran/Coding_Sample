'use client';

import { initialActionState, type ServerActionResponse } from 'hooks/server';
import { ColHeader, ColKeystone } from 'publish-tables/components';
import { startTransition, useActionState, useEffect } from 'react';
import type { DynamParams } from '../page';
import {
  keystoneUnPublishAction,
  type UnPublishActionPayload,
} from '../server/actions';
import type { KeystoneCheckData } from '../server/workflows';

interface KeystoneProps extends DynamParams {}

export default function Keystone(props: KeystoneProps) {
  // Try to un-publish on page load.
  useEffect(() => {
    handleRetry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unPublishWithParams = keystoneUnPublishAction.bind(
    null,
    props as UnPublishActionPayload,
  );
  const [state, dispatch, pending] = useActionState<
    ServerActionResponse<KeystoneCheckData>
  >(unPublishWithParams, initialActionState);

  const handleRetry = () => {
    if (pending) return;
    startTransition(() => dispatch());
  };

  return (
    <ColKeystone state={state} {...props}>
      <ColHeader
        handleRetry={handleRetry}
        pending={pending}
        title={'Studio'}
        info={'Stored in RDS & Keystone.'}
      />
    </ColKeystone>
  );
}
