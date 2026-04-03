'use client';

import { PageError } from 'ingestion-tables/components';
import { useEffect } from 'react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => console.error(error), [error]);

  return (
    <article>
      <PageError reset={reset} />
    </article>
  );
}
