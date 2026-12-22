import { Building2, Globe, MessageCircle, Phone, Sprout, Tractor, type LucideIcon } from 'lucide-react';
import { AUDIENCE, CHANNELS } from '@/lib/landing-content';
import { Reveal } from '../shared/reveal';
import { SectionHeading } from '../shared/section-heading';

const AUDIENCE_ICONS: Record<string, LucideIcon> = { farmers: Tractor, csc: Building2, kvk: Sprout };
const CHANNEL_ICONS: Record<string, LucideIcon> = { web: Globe, whatsapp: MessageCircle, ivr: Phone };

export function AudienceChannels() {
  return (
    <section className="mx-auto flex max-w-[1200px] flex-col gap-24 px-4 py-24 sm:px-6">
      <div className="flex flex-col gap-12" aria-labelledby="aud-title">
        <SectionHeading id="aud-title" eyebrow={AUDIENCE.eyebrow} title={AUDIENCE.title} />
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {AUDIENCE.items.map((a, i) => {
            const Icon = AUDIENCE_ICONS[a.id];
            return (
              <li key={a.id}>
                <Reveal delay={0.08 * i} className="flex h-full flex-col gap-4 border-t-2 border-primary pt-6">
                  <Icon className="h-7 w-7 text-primary" aria-hidden="true" />
                  <h3 className="font-display text-2xl text-foreground">{a.title}</h3>
                  <p className="leading-relaxed text-muted">{a.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12" aria-labelledby="chan-title">
        <div className="lg:col-span-5">
          <SectionHeading id="chan-title" eyebrow={CHANNELS.eyebrow} title={CHANNELS.title} />
        </div>
        <div className="flex flex-col gap-5 lg:col-span-7">
          <Reveal className="grid grid-cols-3 gap-3">
            {CHANNELS.languages.map((l) => (
              <div key={l.code} className="surface-card flex flex-col items-center gap-1 rounded-3xl p-5 text-center">
                <span className="deva font-display text-3xl text-primary">{l.native}</span>
                <span className="text-xs text-muted">{l.name}</span>
              </div>
            ))}
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
              {CHANNELS.channels.map((c) => {
                const Icon = CHANNEL_ICONS[c.id];
                return (
                  <li key={c.id} className="flex min-h-16 items-center justify-between gap-4 px-5 py-4">
                    <span className="flex items-center gap-3 font-semibold text-foreground">
                      <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                      {c.name}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                        c.live ? 'bg-primary-soft text-primary' : 'bg-surface-muted text-muted'
                      }`}
                    >
                      {c.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
