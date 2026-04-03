import type { ID } from 'documents/definitions';
import { Domain } from 'publish-tables/components/helpers';
import { PublishTable } from 'publish-tables/components/server';

export type DynamParams = {
  domain: Domain;
  id: ID;
};

interface PageProps {
  params: Promise<DynamParams>;
}

export default async function Page(props: PageProps) {
  const params = await props.params;

  return <PublishTable showDetails={true} {...params} />;
}
