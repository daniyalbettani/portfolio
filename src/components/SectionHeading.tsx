interface SectionHeadingProps {
  label: string;
  title: string;
}

export function SectionHeading({ label, title }: SectionHeadingProps) {
  return (
    <div className="mb-8">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">
        {label}
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-text sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}
