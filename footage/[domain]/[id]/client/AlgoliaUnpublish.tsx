'use client';

import { initialActionState, type ServerActionResponse } from 'hooks/server';
import { Col, ColHeader } from 'publish-tables/components';
import { startTransition, useActionState, useEffect } from 'react';
import { linkToStore } from 'utils/helpers';
import type { DynamParams } from '../page';
import {
  algoliaUnPublishAction,
  type UnPublishActionPayload,
} from '../server/actions';
import type { AlgoliaCheckData } from '../server/workflows';

interface AlgoliaProps extends DynamParams {}

export default function Algolia(props: AlgoliaProps) {
  // Try to un-publish on page load.
  useEffect(() => {
    handleRetry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unPublishWithParams = algoliaUnPublishAction.bind(
    null,
    props as UnPublishActionPayload,
  );
  const [state, dispatch, pending] = useActionState<
    ServerActionResponse<AlgoliaCheckData>
  >(unPublishWithParams, initialActionState);

  const handleRetry = () => {
    if (pending) return;
    startTransition(() => dispatch());
  };

  return (
    <Col<AlgoliaCheckData> state={state} {...props}>
      <ColHeader
        handleRetry={handleRetry}
        pending={pending}
        title={'Filmpac'}
        info={'Stored in Algolia.'}
        href={linkToStore(props)}
      />
    </Col>
  );
}
