import { Reveal } from './reveal';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  id?: string;
}

export function SectionHeading({ eyebrow, title, description, align = 'left', id }: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <Reveal className={`flex flex-col gap-4 ${centered ? 'mx-auto items-center text-center' : ''} max-w-2xl`}>
      <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        <span aria-hidden="true" className="h-px w-6 bg-gold" />
        {eyebrow}
      </span>
      <h2 id={id} className="font-display text-3xl leading-tight text-balance text-foreground sm:text-4xl md:text-5xl">
        {title}
      </h2>
      {description ? <p className="text-pretty text-base leading-relaxed text-muted sm:text-lg">{description}</p> : null}
    </Reveal>
  );
}
