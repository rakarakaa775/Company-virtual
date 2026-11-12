type SectionHeadingProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  id?: string;
};

export function SectionHeading({
  title,
  description,
  eyebrow,
  id,
}: SectionHeadingProps) {
  return (
    <div className="max-w-2xl">
      {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
      <h2
        className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
        id={id}
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      ) : null}
    </div>
  );
}
