import type { ID } from 'documents/definitions';
import type { SubDomain } from 'publish-tables/components/helpers';
import { RelationPublishTable } from 'publish-tables/components/server';
import type { DynamParams } from '../../page';

export type SubDynamParams = DynamParams & {
  subdomain: SubDomain;
  subId: ID;
};

interface SubPageProps {
  params: Promise<SubDynamParams>;
}

export default async function SubPage(props: SubPageProps) {
  const params = await props.params;

  return <RelationPublishTable showDetails={true} {...params} />;
}
