import 'server-only';

import { Suspense } from 'react';
import Algolia from '../../../footage/[domain]/[id]/[subdomain]/[subId]/client/Algolia';
import AlgoliaUnpublish from '../../../footage/[domain]/[id]/[subdomain]/[subId]/client/AlgoliaUnpublish';
import Ddb from '../../../footage/[domain]/[id]/[subdomain]/[subId]/client/Ddb';
import DdbRemove from '../../../footage/[domain]/[id]/[subdomain]/[subId]/client/DdbRemove';
import DdbUnpublish from '../../../footage/[domain]/[id]/[subdomain]/[subId]/client/DdbUnpublish';
import {
  getIsApproved,
  getIsRelated,
  getPublishedAt,
} from '../../../footage/[domain]/[id]/[subdomain]/[subId]/data/prisma';
import type { SubDynamParams } from '../../../footage/[domain]/[id]/[subdomain]/[subId]/page';
import { DisclosureWrapper, RelationPageTitle, RowHeader } from '../../index';
import classes from '../PublishTable/PublishTable.module.css';

/**
 * +------------------------+---------------------------+------------------------------+----------------------+------------------------+-----------------------------+-------------------------------+
 * | State / Event          | Publish to Algolia        | Un-publish from Algolia      | Write to DDB         | Remove from DDB        | Set Publish in DDB          | Set Un-publish in DDB         |
 * +------------------------+---------------------------+------------------------------+----------------------+------------------------+-----------------------------+-------------------------------+
 * | relation approved      | Yes                       | No                           | (not specified)      | No                     | Yes                         | No                            |
 * | relation un-approved   | No                        | Yes                          | (not specified)      | No                     | No                          | Yes                           |
 * | relation soft-deleted  | No                        | No                           | No                   | Yes                    | No                          | No                            |
 * | parent soft-deleted    | No                        | No                           | No                   | Yes                    | No                          | No                            |
 * | create relation        | No                        | No                           | (not specified)      | No                     | No                          | No                            |
 * +------------------------+---------------------------+------------------------------+----------------------+------------------------+-----------------------------+-------------------------------+
 */

interface RelationPublishTableProps extends SubDynamParams {
  showDetails?: boolean;
  simple?: boolean;
}

export default async function RelationPublishTable({
  showDetails,
  simple = false,
  ...props
}: RelationPublishTableProps) {
  const isApproved = await getIsApproved(props);
  const isRelated = await getIsRelated(props);

  return (
    <section className={classes.container}>
      <DisclosureWrapper open={showDetails}>
        <RelationPageTitle
          getIsApproved={getIsApproved(props)}
          getPublishedAt={getPublishedAt(props)}
          getIsRelated={getIsRelated(props)}
          simple={simple}
          {...props}
        />

        <div className={classes.scrollArea}>
          <RowHeader {...props} />

          <Suspense key={`${props.id}-relation-publish-table-algolia`}>
            {isApproved && isRelated ? (
              <Algolia {...props} />
            ) : (
              <AlgoliaUnpublish {...props} />
            )}
          </Suspense>

          <Suspense key={`${props.id}-relation-publish-table-ddb`}>
            {isRelated ? (
              isApproved ? (
                <Ddb {...props} />
              ) : (
                <DdbUnpublish {...props} />
              )
            ) : (
              <DdbRemove {...props} />
            )}
          </Suspense>
        </div>
      </DisclosureWrapper>
    </section>
  );
}
