export function RichText({ children }: { children: string }) {
  return children.split("`").map((part, index) =>
    index % 2 ? (
      <code
        key={index}
        className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[0.86em] text-foreground"
      >
        {part}
      </code>
    ) : (
      part
    ),
  );
}
