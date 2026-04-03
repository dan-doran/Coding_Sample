'use client';

import { Button, Stack, Text } from '@mantine/core';
import { IconError404 } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import classes from './IdNotFound.module.css';

interface IdNotFoundProps {
  /** Default message is set in signature. **/
  notFoundMessage?: string;
}

export default function IdNotFound({
  notFoundMessage = 'That’s one we couldn’t find in the database. Sorry!',
}: IdNotFoundProps) {
  const router = useRouter();

  return (
    <div className={classes.container}>
      <div className={classes.positioner}>
        <Stack
          align={'center'}
          gap={'xs'}
          mih={'max-content'}
          miw={'max-content'}
        >
          <IconError404
            size={36}
            color={'var(--mantine-color-dimmed)'}
            strokeWidth={1.5}
          />

          <Stack align={'center'} gap={'xl'}>
            <Text maw={400}>{notFoundMessage}</Text>

            <Button onClick={() => router.back()} size={'sm'} color={'dark.1'}>
              Go Back
            </Button>
          </Stack>
        </Stack>
      </div>
    </div>
  );
}
