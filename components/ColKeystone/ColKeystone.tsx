'use client';

import { Anchor, Group, HoverCard, Table, Text } from '@mantine/core';
import {
  IconCircleCheck,
  IconCircleDashedCheck,
  IconCircleX,
  IconClock,
  IconExclamationCircle,
} from '@tabler/icons-react';
import type { ServerActionResponse } from 'hooks/server';
import Link from 'next/link';
import { type PropsWithChildren, useContext, useEffect, useState } from 'react';
import type { DynamParams } from '../../footage/[domain]/[id]/page';
import type { KeystoneCheckData } from '../../footage/[domain]/[id]/server/workflows';
import classes from '../Col/Col.module.css';
import { DisclosureContext } from '../DisclosureContext/disclosure-context';
import { collateFields } from '../helpers';

interface KeystoneColProps extends DynamParams {
  state: ServerActionResponse<KeystoneCheckData>;
}

export default function ColKeystone({
  domain,
  state,
  children: ColHeader,
}: PropsWithChildren<KeystoneColProps>) {
  const fields = collateFields(domain);

  const [invalid, setInvalid] = useState<boolean>();
  useEffect(() => {
    if (state.subtype !== 'success') return;

    if (state.message.startsWith('Validation')) {
      setInvalid(true);
    } else {
      setInvalid(false);
    }
  }, [fields, state]);

  const { opened } = useContext(DisclosureContext);

  return (
    <Table
      layout={'fixed'}
      horizontalSpacing={'xs'}
      verticalSpacing={0}
      tabularNums={true}
      miw={'15rem'}
      className={classes.table}
    >
      {ColHeader}

      {opened ? (
        <Table.Tbody>
          {fields.map((field) => (
            <Table.Tr key={field} h={'2rem'}>
              {state.subtype === 'success' ? (
                state.data?.[field as keyof KeystoneCheckData]?.errors
                  ?.length ? (
                  <InvalidCell
                    fieldData={state.data?.[field as keyof KeystoneCheckData]}
                  />
                ) : state.data?.[field as keyof KeystoneCheckData]?.result ===
                  null ? (
                  <Table.Td>
                    <Text>&nbsp;</Text>
                  </Table.Td>
                ) : (
                  <Cell
                    fieldData={state.data?.[field as keyof KeystoneCheckData]}
                  />
                )
              ) : (
                // Non-success state or indeterminate
                <Table.Td>
                  <Text>&nbsp;</Text>
                </Table.Td>
              )}
            </Table.Tr>
          ))}
        </Table.Tbody>
      ) : (
        <Table.Tbody>
          <Table.Tr h={6}>
            <Table.Td></Table.Td>
          </Table.Tr>
        </Table.Tbody>
      )}

      <Table.Tfoot className={classes.tfoot}>
        <Table.Tr h={'2.5rem'}>
          <Table.Td ta={'center'} className={classes.tfootTd}>
            {state.subtype === 'timeout' ? (
              <IconClock
                title={'Server timeout'}
                color={'var(--mantine-color-yellow-4)'}
                strokeWidth={2}
              />
            ) : state.subtype === 'error' || invalid ? (
              // Server error, or validation error
              <IconCircleX
                title={
                  invalid
                    ? 'Validation error(s)'
                    : (state.message ?? 'Server error')
                }
                color={'var(--mantine-color-error)'}
                strokeWidth={2}
              />
            ) : state.subtype === 'success' ? (
              // Success
              <IconCircleCheck
                color={'var(--mantine-color-green-6)'}
                strokeWidth={2}
              />
            ) : (
              // Initial state or indeterminate
              <IconCircleDashedCheck
                color={'var(--mantine-color-dimmed)'}
                strokeWidth={2}
              />
            )}
          </Table.Td>
        </Table.Tr>
      </Table.Tfoot>
    </Table>
  );
}

function Cell({
  fieldData,
}: {
  fieldData: KeystoneCheckData[keyof KeystoneCheckData] | undefined;
}) {
  return fieldData === undefined ? (
    <Table.Td ta={'center'}>
      <Text title={'n/a'} className={classes.p}>
        —
      </Text>
    </Table.Td>
  ) : typeof fieldData.result === 'string' &&
    fieldData.result.startsWith('http') ? (
    <Table.Td>
      <Anchor
        component={Link}
        href={fieldData.result}
        title={fieldData.result}
        target={'_blank'}
        c={'black'}
        underline={'always'}
      >
        <Text truncate={'start'} className={classes.p}>
          {fieldData.result}
        </Text>
      </Anchor>
    </Table.Td>
  ) : (
    <Table.Td
      ta={
        typeof fieldData.result === 'boolean' ||
        ['true', 'false'].includes(String(fieldData.result))
          ? 'center'
          : Number(fieldData.result) == fieldData.result /* NB non-strict. */
            ? 'right'
            : undefined
      }
    >
      <Text
        title={
          String(fieldData.result).length > 40
            ? String(fieldData.result)
            : undefined
        }
        truncate={'end'}
        className={classes.p}
      >
        {fieldData.result instanceof Date
          ? fieldData.result.toLocaleString()
          : String(fieldData.result)}
      </Text>
    </Table.Td>
  );
}

function InvalidCell({
  fieldData,
}: {
  fieldData: KeystoneCheckData[keyof KeystoneCheckData];
}) {
  return (
    <Table.Td>
      <Group
        gap={!fieldData.result ? 0 : 4}
        align={'flex-start'}
        wrap={'nowrap'}
      >
        <Text
          title={
            String(fieldData.result).length > 40
              ? String(fieldData.result)
              : undefined
          }
          c={'red'}
          fw={500}
          truncate={'end'}
          className={classes.p}
        >
          {!fieldData.result
            ? ''
            : fieldData.result instanceof Date
              ? fieldData.result.toLocaleString()
              : String(fieldData.result)}
        </Text>

        <HoverCard position={'top'}>
          <HoverCard.Target>
            <IconExclamationCircle
              size={18}
              strokeWidth={2}
              color={'var(--mantine-color-error)'}
            />
          </HoverCard.Target>
          <HoverCard.Dropdown bg={'red.0'} p={4}>
            <Text size={'sm'} c={'dark.3'}>
              {!fieldData.result
                ? 'Missing required data.' // NB ignoring provided errors.
                : fieldData.errors!.join(' ')}
            </Text>
          </HoverCard.Dropdown>
        </HoverCard>
      </Group>
    </Table.Td>
  );
}
