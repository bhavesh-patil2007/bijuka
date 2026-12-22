import { Hero } from '@/components/landing/hero';
import { SourceStrip } from '@/components/landing/source-strip';
import { BeforeAfter } from '@/components/landing/before-after';
import { Pipeline } from '@/components/landing/pipeline';
import { Demo } from '@/components/landing/demo';
import { Bento } from '@/components/landing/bento';
import { TrustLab } from '@/components/landing/trust-lab';
import { AudienceChannels } from '@/components/landing/audience-channels';
import { FaqCta } from '@/components/landing/faq-cta';

export default function LandingPage() {
  return (
    <div className="w-full">
      <Hero />
      <SourceStrip />
      <BeforeAfter />
      <Pipeline />
      <Demo />
      <Bento />
      <TrustLab />
      <AudienceChannels />
      <FaqCta />
    </div>
  );
}
