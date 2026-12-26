import { notFound } from 'next/navigation';
import Proto from '../../../../../../packages/three/src/hero-sketches';

export const dynamic = 'force-dynamic';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ d?: string; m?: string }>;
}) {
  if (process.env.NAAZHI_PORTRAITS !== '1') notFound();
  const { d = 'a', m } = await searchParams;
  return <Proto dir={d} phone={m === '1'} />;
}
