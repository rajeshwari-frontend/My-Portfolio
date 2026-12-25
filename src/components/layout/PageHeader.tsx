type PageHeaderProps = {
  title: string;
  description?: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
        {title}
      </h1>
      {description && <p className="mt-4 text-lg text-muted">{description}</p>}
    </header>
  );
}
