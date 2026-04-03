'use client';

import { Table, Title } from '@mantine/core';
import { IconArrowDown, IconArrowUp } from '@tabler/icons-react';
import { useContext } from 'react';
import type { SubDynamParams } from '../../footage/[domain]/[id]/[subdomain]/[subId]/page';
import { DynamParams } from '../../footage/[domain]/[id]/page';
import classes from '../Col/Col.module.css';
import { DisclosureContext } from '../DisclosureContext/disclosure-context';
import { collateFields } from '../helpers';

type RowHeaderProps = DynamParams | SubDynamParams;

export default function RowHeader(props: RowHeaderProps) {
  const domain = 'subdomain' in props ? props.subdomain : props.domain;
  const fields = collateFields(domain);

  const { opened, toggle } = useContext(DisclosureContext);

  return (
    <Table
      horizontalSpacing={'xs'}
      verticalSpacing={0}
      tabularNums={true}
      maw={'min-content'}
      miw={'10rem'}
    >
      <Table.Thead bg={'white'}>
        <Table.Tr h={'2rem'} style={{ verticalAlign: 'bottom' }}>
          <Table.Th onClick={toggle} style={{ cursor: 'pointer' }}>
            {opened ? (
              <IconArrowDown
                title={'Click to collapse.'}
                size={18}
                color={'var(--mantine-color-dimmed)'}
                style={{ transform: 'translateY(4px)' }}
              />
            ) : (
              <IconArrowUp
                title={'Click to see details.'}
                size={18}
                color={'var(--mantine-color-dimmed)'}
                style={{ transform: 'translateY(4px)' }}
              />
            )}
          </Table.Th>
        </Table.Tr>
      </Table.Thead>

      {opened ? (
        <Table.Tbody>
          {fields.map((field) => (
            <Table.Tr key={`${field}-head`} h={'2rem'}>
              <Table.Th ta={'right'}>
                <Title order={3} fw={600} className={classes.p}>
                  {field}
                </Title>
              </Table.Th>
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
        <Table.Tr h={'2.5rem'} style={{ verticalAlign: 'top' }}>
          <Table.Td onClick={toggle} style={{ cursor: 'pointer' }}>
            {opened ? (
              <IconArrowUp
                title={'Click to collapse.'}
                size={18}
                color={'var(--mantine-color-dimmed)'}
                style={{ transform: 'translateY(4px)' }}
              />
            ) : (
              <IconArrowDown
                title={'Click to see details.'}
                size={18}
                color={'var(--mantine-color-dimmed)'}
                style={{ transform: 'translateY(4px)' }}
              />
            )}
          </Table.Td>
        </Table.Tr>
      </Table.Tfoot>
    </Table>
  );
}
