export function DraftMedia({ title, locale }: { title: string; locale: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 border border-border p-8 text-center">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">{locale === "ro" ? "Schiță" : "Draft"}</span>
      <span className="text-2xl font-normal tracking-tight sm:text-3xl">{title}</span>
      <span className="text-sm text-muted-foreground">{locale === "ro" ? "Imagini în pregătire" : "Project images to come"}</span>
    </div>
  );
}
