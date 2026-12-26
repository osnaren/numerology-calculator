import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  Clock3,
  GalleryVerticalEnd,
  Hash,
  Orbit,
  Signature,
  Sparkles,
  Star,
  Sunrise,
  Sun,
  Infinity as Rings,
  type LucideIcon,
} from 'lucide-react';
import type { ToolIcon as ToolIconName } from '@/registry/tools';

const ICONS: Record<ToolIconName, LucideIcon> = {
  numbers: Hash,
  grahas: Sun,
  book: BookOpen,
  star: Star,
  orbit: Orbit,
  calendar: CalendarDays,
  clock: Clock3,
  chart: ChartNoAxesColumn,
  timeline: GalleryVerticalEnd,
  rings: Rings,
  name: Signature,
  sunrise: Sunrise,
  sparkle: Sparkles,
};

export function ToolIcon({ name, className }: { name: ToolIconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} strokeWidth={1.4} aria-hidden />;
}
