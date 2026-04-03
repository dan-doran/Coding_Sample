'use client';

import { Anchor, Table, Text } from '@mantine/core';
import {
  IconCircleCheck,
  IconCircleDashedCheck,
  IconCircleX,
  IconClock,
} from '@tabler/icons-react';
import { FRN } from 'documents/definitions';
import type { ServerActionResponse } from 'hooks/server';
import Link from 'next/link';
import { type PropsWithChildren, useContext, useEffect, useState } from 'react';
import type { SubDynamParams } from '../../footage/[domain]/[id]/[subdomain]/[subId]/page';
import classes from '../Col/Col.module.css';
import { DisclosureContext } from '../DisclosureContext/disclosure-context';
import { collateFields } from '../helpers';

type ColProps<T extends object> = SubDynamParams & {
  state: ServerActionResponse<T>;
};

export default function RelationCol<T extends object>({
  state,
  children: ColHeader,
  ...props
}: PropsWithChildren<ColProps<T>>) {
  const fields = collateFields(props.subdomain);

  const [notReady, setNotReady] = useState<boolean>(true);
  useEffect(() => {
    if (state.subtype !== 'success') return;

    if (state.message.startsWith('Transformation')) {
      setNotReady(true);
    } else {
      setNotReady(false);
    }
  }, [fields, state]);
  const [unPublished, setUnPublished] = useState<boolean>(true);
  useEffect(() => {
    if (state.subtype !== 'success') return;

    if (
      state.message.startsWith('Unpublished') ||
      state.message.startsWith('Removed')
    ) {
      setUnPublished(true);
    } else {
      setUnPublished(false);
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
              {state.subtype === 'success' && !notReady && !unPublished ? (
                state.data?.[field as keyof T] === null ? (
                  <Table.Td>
                    <Text>&nbsp;</Text>
                  </Table.Td>
                ) : (
                  <Cell fieldData={state.data?.[field as keyof T]} />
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
            ) : state.subtype === 'error' ? (
              // Server error
              <IconCircleX
                title={state.message ?? 'Server error'}
                color={'var(--mantine-color-error)'}
                strokeWidth={2}
              />
            ) : state.subtype === 'success' && !notReady ? (
              // Success
              <IconCircleCheck
                title={!notReady ? (state.message ?? '') : undefined}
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

function Cell({ fieldData }: { fieldData?: unknown }) {
  return fieldData === undefined ? (
    <Table.Td ta={'center'}>
      <Text title={'n/a'} className={classes.p}>
        —
      </Text>
    </Table.Td>
  ) : typeof fieldData === 'string' && fieldData.startsWith('http') ? (
    <Table.Td>
      <Anchor
        component={Link}
        href={fieldData}
        title={fieldData}
        target={'_blank'}
        c={'black'}
        underline={'always'}
      >
        <Text truncate={'start'} className={classes.p}>
          {fieldData}
        </Text>
      </Anchor>
    </Table.Td>
  ) : (
    <Table.Td
      ta={
        typeof fieldData === 'boolean' ||
        ['true', 'false'].includes(String(fieldData))
          ? 'center'
          : Number(fieldData) == fieldData /* NB non-strict. */
            ? 'right'
            : undefined
      }
    >
      <Text
        title={
          isKnownObj(fieldData)
            ? JSON.stringify(fieldData)
            : String(fieldData).length > 40
              ? String(fieldData)
              : undefined
        }
        truncate={'end'}
        className={classes.p}
      >
        {fieldData instanceof Date
          ? fieldData.toLocaleString()
          : isKnownObj(fieldData)
            ? JSON.stringify(fieldData)
            : String(fieldData)}
      </Text>
    </Table.Td>
  );
}

function isKnownObj(fieldData: unknown): boolean {
  return (
    (fieldData as { frn: FRN })?.frn !== undefined || // `contributor` or `scene` in DDB
    (fieldData as { kind: string })?.kind !== undefined // `legalIssues` in DDB
  );
}
