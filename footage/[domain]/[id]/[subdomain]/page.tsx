import { notFound } from 'next/navigation';
import type { SubDomain } from '../../../../components/helpers';

const supportedDomains: SubDomain[] = [
  'collx-in-clip',
  'model-in-clip',
  'clip-in-collx',
  'collx-in-collx',
  'clip-in-model',
  'clip-in-scene',
];

type DynamParams = {
  subdomain: SubDomain;
};

interface PageProps {
  params: Promise<DynamParams>;
}

export default async function Page(props: PageProps) {
  const params = await props.params;
  if (!supportedDomains.includes(params.subdomain)) notFound();
}
