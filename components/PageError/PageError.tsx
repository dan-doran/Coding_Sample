'use client';

import { Button, Stack, Text } from '@mantine/core';
import { IconAlertOctagonFilled } from '@tabler/icons-react';
import classes from './PageError.module.css';

interface PageErrorProps {
  /** Default message is set in signature. **/
  errorMessage?: string;
  reset?(): void;
}

export default function PageError({
  errorMessage = 'Hmm, some kind of issue reaching the server?',
  reset,
}: PageErrorProps) {
  return (
    <div className={classes.container}>
      <div className={classes.positioner}>
        <Stack
          align={'center'}
          gap={'xs'}
          mih={'max-content'}
          miw={'max-content'}
        >
          <IconAlertOctagonFilled
            size={32}
            color={'var(--mantine-color-error)'}
            strokeWidth={1.5}
          />

          <Stack align={'center'} gap={'xl'}>
            <Text>{errorMessage}</Text>

            <Button
              onClick={reset ? () => reset() : undefined}
              size={'sm'}
              color={'dark.1'}
            >
              Try Again
            </Button>
          </Stack>
        </Stack>
      </div>
    </div>
  );
}
