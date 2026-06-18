"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Renders GitHub-flavored Markdown with WorkProof's token-based prose styles
 * (see `.prose-workproof` in globals.css). Used for the brag-doc preview and the
 * print/PDF view.
 */
export function Markdown({ content }: { content: string }) {
  return (
    <div className="prose-workproof">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
