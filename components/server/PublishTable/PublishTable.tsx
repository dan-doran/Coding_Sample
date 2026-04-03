import 'server-only';

import { Suspense } from 'react';
import Algolia from '../../../footage/[domain]/[id]/client/Algolia';
import AlgoliaUnpublish from '../../../footage/[domain]/[id]/client/AlgoliaUnpublish';
import Ddb from '../../../footage/[domain]/[id]/client/Ddb';
import DdbUnpublish from '../../../footage/[domain]/[id]/client/DdbUnpublish';
import Keystone from '../../../footage/[domain]/[id]/client/Keystone';
import KeystoneUnpublish from '../../../footage/[domain]/[id]/client/KeystoneUnpublish';
import {
  getIsApproved,
  getPublishedAt,
} from '../../../footage/[domain]/[id]/data/prisma';
import type { DynamParams } from '../../../footage/[domain]/[id]/page';
import { DisclosureWrapper, PageTitle, RowHeader } from '../../index';
import classes from './PublishTable.module.css';

/**
 * +------------------+----------------------+---------------------------+--------------+------------------+-----------------------+----------------------------+
 * | State / Event    | Publish to Algolia   | Un-publish from Algolia   | Write to DDB | Remove from DDB  | Set Publish in DDB    | Set Un-publish in DDB      |
 * +------------------+----------------------+---------------------------+--------------+------------------+-----------------------+----------------------------+
 * | Create           | No                   | No                        | Yes          | No               | No                    | No                         |
 * | Approved         | Yes                  | No                        | Yes          | No               | Yes                   | No                         |
 * | Un-approved      | No                   | Yes                       | Yes          | No               | No                    | Yes                        |
 * | Soft-deleted     | No                   | No                        | No           | Yes              | No                    | No                         |
 * +------------------+----------------------+---------------------------+--------------+------------------+-----------------------+----------------------------+
 */

interface PublishTableProps extends DynamParams {
  showDetails?: boolean;
  simple?: boolean;
}

export default async function PublishTable({
  showDetails,
  simple,
  ...props
}: PublishTableProps) {
  const approved = await getIsApproved(props);

  return (
    <section className={classes.container}>
      <DisclosureWrapper open={showDetails}>
        <PageTitle
          getIsApproved={getIsApproved(props)}
          getPublishedAt={getPublishedAt(props)}
          simple={simple}
          {...props}
        />

        <div className={classes.scrollArea}>
          <RowHeader {...props} />

          <Suspense key={`${props.id}-publish-table-keystone`}>
            {approved ? (
              <Keystone {...props} />
            ) : (
              <KeystoneUnpublish {...props} />
            )}
          </Suspense>

          <Suspense key={`${props.id}-publish-table-algolia`}>
            {approved ? (
              <Algolia {...props} />
            ) : (
              <AlgoliaUnpublish {...props} />
            )}
          </Suspense>

          <Suspense key={`${props.id}-publish-table-ddb`}>
            {approved ? <Ddb {...props} /> : <DdbUnpublish {...props} />}
          </Suspense>
        </div>
      </DisclosureWrapper>
    </section>
  );
}
