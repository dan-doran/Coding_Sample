'use client';

import {
  ActionIcon,
  Anchor,
  Group,
  HoverCard,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { IconInfoCircle, IconRefresh } from '@tabler/icons-react';
import Link from 'next/link';
import classes from './ColHeader.module.css';

interface ColHeaderProps {
  handleRetry(): void;
  pending: boolean;
  title: string;
  info?: string;
  href?: string;
}

export default function ColHeader({
  handleRetry,
  pending,
  title,
  info,
  href,
}: ColHeaderProps) {
  return (
    <Table.Thead bg={'white'}>
      <Table.Tr h={'2rem'}>
        <Table.Th>
          <Group justify={'space-between'} wrap={'nowrap'}>
            <Group gap={4} align={'flex-start'} wrap={'nowrap'}>
              {href ? (
                <Anchor
                  component={Link}
                  href={href}
                  title={href}
                  target={'_blank'}
                  c={'black'}
                  underline={'always'}
                >
                  <Title order={2} textWrap={'nowrap'} className={classes.h2}>
                    {title}
                  </Title>
                </Anchor>
              ) : (
                <Title order={2} textWrap={'nowrap'} className={classes.h2}>
                  {title}
                </Title>
              )}

              <HoverCard offset={0} position={'top-end'}>
                <HoverCard.Target>
                  <IconInfoCircle
                    size={16}
                    strokeWidth={1.5}
                    color={'var(--mantine-color-dimmed)'}
                  />
                </HoverCard.Target>
                <HoverCard.Dropdown p={4}>
                  <Text size={'sm'} c={'dark.3'}>
                    {info}
                  </Text>
                </HoverCard.Dropdown>
              </HoverCard>
            </Group>

            <HoverCard
              position={'bottom'}
              offset={0}
              arrowSize={12}
              withArrow={true}
              openDelay={1_000}
            >
              <HoverCard.Target>
                <ActionIcon
                  onClick={(e) => {
                    if (pending) {
                      e.preventDefault();
                      return;
                    }
                    handleRetry();
                  }}
                  variant={'subtle'}
                >
                  <IconRefresh
                    strokeWidth={2.5}
                    className={pending ? classes.iconRefreshSpin : undefined}
                  />
                </ActionIcon>
              </HoverCard.Target>
              <HoverCard.Dropdown bg={'yellow.1'} p={4}>
                <Text c={'dark.3'}>
                  Click to retry & refresh with latest data.
                </Text>
              </HoverCard.Dropdown>
            </HoverCard>
          </Group>
        </Table.Th>
      </Table.Tr>
    </Table.Thead>
  );
}
