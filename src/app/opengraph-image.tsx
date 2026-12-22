import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #07130c 0%, #14532d 55%, #166534 100%)',
          padding: '64px',
          color: '#f6f8f4',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: 30, fontWeight: 700 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: '#22c55e',
              color: '#05120a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 30,
            }}
          >
            B
          </div>
          Bijuka
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: 920 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.08 }}>
            Trusted farm &amp; scheme answers you can verify.
          </div>
          <div style={{ fontSize: 26, color: '#bbf7d0' }}>
            Official sources only · Abstain-first · Policy-as-Code YAML rules · EN · हिन्दी · मराठी
          </div>
        </div>

        <div style={{ fontSize: 20, color: '#86efac' }}>
          Team Ai_larpers (ID 257) · Problem Statement AG-07 · TechFiesta&apos;27, SCTR&apos;s PICT Pune
        </div>
      </div>
    ),
    { ...size }
  );
}
