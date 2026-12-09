/** Shown when a case study has neither its own media nor placeholder art. */
export function PlaceholderMedia({ title }: { title: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center border border-border p-8 text-center">
      <span className="text-2xl font-normal tracking-tight sm:text-3xl">
        {title}
      </span>
    </div>
  );
}
