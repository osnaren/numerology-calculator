import { iconImage } from '@/lib/og/icon';

const VARIANTS = {
  '192': { size: 192, padding: 0.12 },
  '512': { size: 512, padding: 0.12 },
  maskable: { size: 512, padding: 0.22 },
} as const;

export const dynamic = 'force-static';

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  const v = VARIANTS[variant as keyof typeof VARIANTS] ?? VARIANTS['512'];
  return iconImage(v.size, { padding: v.padding });
}
