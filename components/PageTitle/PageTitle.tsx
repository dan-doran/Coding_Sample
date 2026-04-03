'use client';

import { Group, HoverCard, Stack, Text, Title } from '@mantine/core';
import {
  IconDotsVertical,
  IconFileBroken,
  IconFileLike,
  IconRefresh,
} from '@tabler/icons-react';
import { ReportRejectMenu } from 'forms/components';
import { use } from 'react';
import { capitalize } from 'utils/helpers';
import { DynamParams } from '../../footage/[domain]/[id]/page';
import classes from './PageTitle.module.css';

type PageTitleProps = DynamParams & {
  getIsApproved: Promise<boolean>;
  getPublishedAt: Promise<Date | undefined>;
  simple?: boolean;
};

export default function PageTitle({
  getIsApproved,
  getPublishedAt,
  simple = false,
  domain,
  id,
}: Extract<PageTitleProps, DynamParams>) {
  const isApproved = use(getIsApproved);
  const publishedAt = use(getPublishedAt);

  return (
    <Group
      component={'header'}
      justify={'space-between'}
      align={'flex-start'}
      pl={10}
      pt={6}
      pr={domain === 'model' ? 6 : undefined}
    >
      {simple ? (
        <Title
          order={1}
          textWrap={'nowrap'}
          className={simple ? classes.h1Simple : classes.h1}
        >
          {capitalize(domain)} {id}
        </Title>
      ) : (
        <Stack gap={0}>
          <Title
            order={1}
            textWrap={'nowrap'}
            className={simple ? classes.h1Simple : classes.h1}
          >
            {capitalize(domain)} {id}
          </Title>
          <Title order={4} className={classes.h4}>
            Click the header buttons (&nbsp;
            <IconRefresh size={18} style={{ transform: 'translateY(4px)' }} />
            &nbsp;) to retry.
          </Title>
        </Stack>
      )}

      <Group gap={0} align={'flex-start'}>
        {isApproved ? (
          publishedAt ? (
            <HoverCard
              position={'left'}
              arrowSize={12}
              offset={0}
              withArrow={true}
            >
              <HoverCard.Target>
                <IconFileLike
                  title={`${capitalize(domain)} approved for publish`}
                  size={20}
                  color={'var(--mantine-color-green-6)'}
                  strokeWidth={1.5}
                />
              </HoverCard.Target>
              <HoverCard.Dropdown p={4} bg={'gray.0'}>
                <Text c={'dark.3'}>
                  First published {publishedAt.toLocaleString()}.
                </Text>
              </HoverCard.Dropdown>
            </HoverCard>
          ) : (
            <IconFileLike
              title={`${capitalize(domain)} approved for publish`}
              size={20}
              color={'var(--mantine-color-green-6)'}
              strokeWidth={1.5}
            />
          )
        ) : (
          <IconFileBroken
            title={`${capitalize(domain)} is work in progress`}
            size={20}
            color={'var(--mantine-color-gray-7)'}
            strokeWidth={1.5}
          />
        )}

        {domain === 'model' ? undefined : (
          <ReportRejectMenu domain={domain} id={id}>
            <IconDotsVertical
              size={20}
              color={'var(--mantine-color-gray-7)'}
              style={{ cursor: 'pointer' }}
            />
          </ReportRejectMenu>
        )}
      </Group>
    </Group>
  );
}
