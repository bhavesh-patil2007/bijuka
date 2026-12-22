import { HeroSection } from '@/components/landing/HeroSection';
import { PipelineSection } from '@/components/landing/PipelineSection';
import { InteractiveDemo } from '@/components/landing/InteractiveDemo';
import { TrustAndFaq } from '@/components/landing/TrustAndFaq';

const OFFICIAL_SOURCES = ['PIB', 'RBI', 'ICAR', 'IMD', 'Scheme Portals'];

export default function LandingPage() {
  return (
    <div className="w-full">
      {/* 2. Hero */}
      <HeroSection />

      {/* 3. Trust Strip (wordmarks only — no fake logos) */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)] py-7">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-4 px-4 sm:flex-row sm:justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
            Answers come only from official sources.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
            {OFFICIAL_SOURCES.map((src) => (
              <span
                key={src}
                className="font-[family-name:var(--font-display)] text-base font-bold tracking-wide text-[var(--fg)]/75"
              >
                {src}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How it works (Signature 4-step pipeline) */}
      <PipelineSection />

      {/* 6. Interactive demo (5 sample question tabs) */}
      <InteractiveDemo />

      {/* 4, 7, 8, 9, 10, 11, 12 */}
      <TrustAndFaq />
    </div>
  );
}
