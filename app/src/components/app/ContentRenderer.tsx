import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Image from "next/image";

interface ContentRendererProps {
  content: string;
}

const components: any = {
  h2: ({ children, ...props }: any) => (
    <h2 className="text-2xl font-bold tracking-tight mt-16 mb-4 pb-2 border-b border-[var(--border)]" {...props}>{children}</h2>
  ),
  h3: ({ children, ...props }: any) => (
    <h3 className="text-xl font-semibold tracking-tight mt-12 mb-4 text-[var(--fg)]" {...props}>{children}</h3>
  ),
  h4: ({ children, ...props }: any) => (
    <h4 className="text-lg font-semibold mt-8 mb-3 text-[var(--fg)]" {...props}>{children}</h4>
  ),
  p: ({ children, ...props }: any) => (
    <p className="text-[var(--muted-fg)] leading-relaxed mb-4 max-w-[80ch] text-[15px]" {...props}>{children}</p>
  ),
  strong: ({ children, ...props }: any) => (
    <strong className="text-[var(--fg)] font-semibold" {...props}>{children}</strong>
  ),
  code: ({ className, children, ...props }: any) => {
    const isInline = !className;
    if (isInline) {
      return <code className="bg-[var(--muted)] px-1.5 py-0.5 rounded text-sm font-mono text-indigo-600 dark:text-indigo-400" {...props}>{children}</code>;
    }
    return (
      <pre className="bg-[var(--muted)] border border-[var(--border)] rounded-lg p-4 overflow-x-auto my-4">
        <code className="text-sm font-mono text-[var(--fg)]" {...props}>{children}</code>
      </pre>
    );
  },
  ul: ({ children, ...props }: any) => (
    <ul className="text-[var(--muted-fg)] ml-6 mb-4 space-y-1 list-disc" {...props}>{children}</ul>
  ),
  ol: ({ children, ...props }: any) => (
    <ol className="text-[var(--muted-fg)] ml-6 mb-4 space-y-1 list-decimal" {...props}>{children}</ol>
  ),
  li: ({ children, ...props }: any) => (
    <li className="mb-1" {...props}>{children}</li>
  ),
  table: ({ children, ...props }: any) => (
    <div className="overflow-x-auto my-6 rounded-lg border border-[var(--border)]">
      <table className="w-full text-sm" {...props}>{children}</table>
    </div>
  ),
  thead: ({ children, ...props }: any) => (
    <thead className="bg-[var(--muted)]" {...props}>{children}</thead>
  ),
  th: ({ children, ...props }: any) => (
    <th className="text-left p-3 font-semibold text-xs uppercase tracking-wider text-[var(--fg)]" {...props}>{children}</th>
  ),
  td: ({ children, ...props }: any) => (
    <td className="p-3 border-t border-[var(--border)] text-[var(--muted-fg)]" {...props}>{children}</td>
  ),
  blockquote: ({ children, ...props }: any) => (
    <blockquote className="border-l-4 border-indigo-400 dark:border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-r-lg px-5 py-3 my-4 text-[var(--muted-fg)]" {...props}>{children}</blockquote>
  ),
  hr: (props: any) => <hr className="my-8 border-[var(--border)]" {...props} />,
  a: ({ children, href, ...props }: any) => (
    <a href={href} className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium" {...props}>{children}</a>
  ),
  // Inline image rendering — immersive, full-width within the content container
  img: ({ src, alt, ...props }: any) => {
    if (!src) return null;
    return (
      <figure className="my-10 -mx-8 lg:-mx-12 xl:-mx-16">
        <div className="bg-[var(--muted)] rounded-none overflow-hidden">
          <Image src={src} alt={alt || "Diagram"} width={1792} height={1024} className="w-full h-auto" unoptimized loading="lazy" />
        </div>
        {alt && !alt.startsWith("/") && (
          <figcaption className="mt-3 text-center text-xs text-[var(--muted-fg)] px-8">{alt}</figcaption>
        )}
      </figure>
    );
  },
};

export function ContentRenderer({ content }: ContentRendererProps) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {content}
    </ReactMarkdown>
  );
}
