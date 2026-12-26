'use client';

import { supportsHaptics } from '@naazhi/motion';
import { IconButton, Segmented, Switch, THEMES, type ThemeId } from '@naazhi/ui';
import { Settings2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useState, useSyncExternalStore } from 'react';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useSettings, type MotionPreference } from '@/lib/settings/store';
import { useFeedback } from '@/lib/settings/use-feedback';

const noopSubscribe = () => () => {};

/** Theme, sound, vibration, motion and numeral preferences in a smooth Radix Popover. */
export function SettingsPanel() {
  const t = useTranslations('controls');
  const [open, setOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const settings = useSettings();
  const feedback = useFeedback();
  const canVibrate = useSyncExternalStore(noopSubscribe, supportsHaptics, () => false);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        feedback.play('tap');
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <IconButton label={t('settings')} active={open}>
          {open ? <X className="size-4.5" /> : <Settings2 className="size-4.5" />}
        </IconButton>
      </PopoverTrigger>

      <PopoverContent aria-label={t('settings')}>
        <div className="flex items-center justify-between border-b border-line pb-3">
          <span className="font-mono text-xs tracking-[0.2em] text-gold uppercase">
            {t('settings')}
          </span>
          <PopoverClose asChild>
            <IconButton label={t('settings')}>
              <X className="size-4" />
            </IconButton>
          </PopoverClose>
        </div>

        <section className="space-y-2">
          <h3 className="text-xs tracking-[0.2em] text-muted uppercase">{t('theme')}</h3>
          <Segmented<ThemeId>
            label={t('theme')}
            size="sm"
            value={(theme as ThemeId) ?? 'night'}
            options={THEMES.map((th) => ({ value: th.id, label: t(`themes.${th.id}`) }))}
            onChange={(v) => {
              feedback.play('toggle');
              setTheme(v);
            }}
          />
        </section>

        <section className="space-y-2">
          <h3 className="text-xs tracking-[0.2em] text-muted uppercase">{t('motion')}</h3>
          <Segmented<MotionPreference>
            label={t('motion')}
            size="sm"
            value={settings.motion}
            options={(['system', 'full', 'reduced'] as const).map((m) => ({
              value: m,
              label: t(`motionOptions.${m}`),
            }))}
            onChange={(v) => {
              feedback.play('toggle');
              settings.setMotion(v);
            }}
          />
        </section>

        <section className="space-y-2">
          <h3 className="text-xs tracking-[0.2em] text-muted uppercase">{t('numerals')}</h3>
          <Segmented
            label={t('numerals')}
            size="sm"
            value={settings.numerals}
            options={(['latin', 'tamil'] as const).map((n) => ({
              value: n,
              label: t(`numeralOptions.${n}`),
            }))}
            onChange={(v) => {
              feedback.play('toggle');
              settings.setNumerals(v);
            }}
          />
        </section>

        <section className="space-y-3 border-t border-line pt-4">
          <label className="block space-y-1.5">
            <span className="text-sm text-ink">{t('volume')}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              onChange={(e) => settings.setVolume(Number(e.target.value))}
              className="w-full accent-[var(--nz-gold)]"
            />
          </label>
          {canVibrate && (
            <Switch
              label={t('haptics')}
              description={t('hapticsHint')}
              checked={settings.haptics}
              onCheckedChange={(v) => {
                settings.setHaptics(v);
                feedback.play('toggle');
              }}
            />
          )}
        </section>
      </PopoverContent>
    </Popover>
  );
}
