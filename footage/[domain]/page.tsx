import { notFound } from 'next/navigation';
import type { Domain } from '../../components/helpers';

const supportedDomains: Domain[] = ['clip', 'collection', 'model', 'scene'];

type DynamParams = {
  domain: Domain;
};

interface PageProps {
  params: Promise<DynamParams>;
}

export default async function Page(props: PageProps) {
  const params = await props.params;
  if (!supportedDomains.includes(params.domain)) notFound();
}
