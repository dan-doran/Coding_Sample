'use client';

import { Button, Table, Text, ThemeIcon } from '@mantine/core';
import { IconExclamationMark } from '@tabler/icons-react';
import Link from 'next/link';
import { capitalize } from 'utils/helpers';
import type { CheckProgressData } from './server/workflows/checkProgress';

type ProblemRowProps = CheckProgressData['problems'][number];

export default function ProblemRow(props: ProblemRowProps) {
  return (
    <Table.Tr>
      <Table.Td>
        <ThemeIcon
          size={'sm'}
          color={'var(--mantine-color-error)'}
          radius={'50%'}
        >
          <IconExclamationMark size={18} strokeWidth={2.5} />
        </ThemeIcon>
      </Table.Td>
      <Table.Td>
        {'subdomain' in props ? (
          <Text ff={'var(--font-barlow)'}>
            {capitalize(props.subdomain.split('-')[0])} {props.subId} in{' '}
            {props.subdomain.split('-')[2]} {props.id}
          </Text>
        ) : (
          <Text ff={'var(--font-barlow)'} style={{ textWrap: 'nowrap' }}>
            {capitalize(props.domain)} {props.id}
          </Text>
        )}
      </Table.Td>
      <Table.Td>
        <Text ff={'var(--font-barlow)'}>{props.description}</Text>
      </Table.Td>
      <Table.Td>
        {'subdomain' in props ? (
          <Button
            component={Link}
            // Example: /publish-tables/footage/collection/AAA0041/clip-in-collx/AAA0002
            href={`/publish-tables/footage/${props.domain}/${props.id}/${props.subdomain}/${props.subId}`}
            target={'_blank'}
          >
            Retry
          </Button>
        ) : (
          <Button
            component={Link}
            href={`/${props.operation === 'ingest' ? 'ingestion' : 'publish'}-tables/footage/${props.domain}/${props.id}`}
            target={'_blank'}
          >
            Retry
          </Button>
        )}
      </Table.Td>
    </Table.Tr>
  );
}
