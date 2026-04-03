'use client';

import { Group, HoverCard, Stack, Text, Title } from '@mantine/core';
import { IconLink, IconRefresh, IconUnlink } from '@tabler/icons-react';
import { use } from 'react';
import { capitalize } from 'utils/helpers';
import type { SubDynamParams } from '../../footage/[domain]/[id]/[subdomain]/[subId]/page';
import classes from '../PageTitle/PageTitle.module.css';

type PageTitleProps = SubDynamParams & {
  getIsApproved: Promise<boolean>;
  getPublishedAt: Promise<Date | undefined>;
  getIsRelated: Promise<boolean>;
  simple?: boolean;
};

export default function RelationPageTitle({
  getIsApproved,
  getPublishedAt,
  getIsRelated,
  simple = false,
  ...props
}: Extract<PageTitleProps, SubDynamParams>) {
  const isApproved = use(getIsApproved);
  const publishedAt = use(getPublishedAt);
  const isRelated = use(getIsRelated);

  return (
    <Group
      component={'header'}
      justify={'space-between'}
      align={'flex-start'}
      pl={10}
      pt={6}
      pr={6}
    >
      {simple ? (
        <Title
          order={1}
          textWrap={'nowrap'}
          className={simple ? classes.h1Simple : classes.h1}
        >
          {/* Example: Clip AAA0000 in Collx AAB0020 */}
          {capitalize(props.subdomain.split('-')[0])} {props.subId} in{' '}
          {capitalize(props.subdomain.split('-')[2])} {props.id}
        </Title>
      ) : (
        <Stack gap={0}>
          <Title
            order={1}
            textWrap={'nowrap'}
            className={simple ? classes.h1Simple : classes.h1}
          >
            {capitalize(props.subdomain.split('-')[0])} {props.subId} in{' '}
            {capitalize(props.subdomain.split('-')[2])} {props.id}
          </Title>
          <Title order={4} className={classes.h4}>
            Click the header buttons (&nbsp;
            <IconRefresh size={18} style={{ transform: 'translateY(4px)' }} />
            &nbsp;) to retry.
          </Title>
        </Stack>
      )}

      <Group gap={0} align={'flex-start'}>
        {isApproved && isRelated ? (
          publishedAt ? (
            <HoverCard
              position={'left'}
              arrowSize={12}
              offset={0}
              withArrow={true}
            >
              <HoverCard.Target>
                <IconLink
                  title={`${capitalize(props.subdomain.split('-')[0])} approved for publish`}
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
            <IconLink
              title={`${capitalize(props.subdomain.split('-')[0])} approved for publish`}
              size={20}
              color={'var(--mantine-color-green-6)'}
              strokeWidth={1.5}
            />
          )
        ) : (
          <IconUnlink
            title={`${capitalize(props.subdomain.split('-')[0])} ${isRelated ? 'is work in progress' : 'is not related'}`}
            size={20}
            color={'var(--mantine-color-gray-7)'}
            strokeWidth={1.5}
          />
        )}
      </Group>
    </Group>
  );
}
