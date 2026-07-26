"use client";

import { cn } from "@/lib/utils";

interface CodeExample {
  code: string;
  title: string;
}

export interface LessonContentProps {
  /** Markdown/rich text content */
  content: string;
  /** Code examples array */
  codeExamples?: CodeExample[] | null;
}

/**
 * Client component — dars kontentini render qiladi
 * Markdown matnni formatted text sifatida ko'rsatadi
 * Kod misollarini <pre> bloklari bilan render qiladi
 * Har bir kod misoli keyinchalik Monaco Editor bilan integratsiya qilinadi
 * Validates: Requirements 2.3, 8.4
 */
export function LessonContent({ content, codeExamples }: LessonContentProps) {
  return (
    <div className="space-y-8">
      {/* Lesson text content */}
      <div
        className={cn(
          "prose prose-sm sm:prose-base dark:prose-invert max-w-none",
          "prose-headings:text-foreground prose-p:text-foreground/90",
          "prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-sm",
          "prose-pre:bg-muted prose-pre:border prose-pre:border-border",
          "prose-a:text-primary prose-a:underline hover:prose-a:no-underline",
          "prose-li:text-foreground/90",
          "overflow-x-auto break-words"
        )}
        dangerouslySetInnerHTML={{ __html: formatContent(content) }}
      />

      {/* Code examples section */}
      {codeExamples && codeExamples.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-foreground">
            Kod misollari
          </h2>
          <div className="space-y-4">
            {codeExamples.map((example, index) => (
              <div
                key={index}
                className="rounded-lg border border-border overflow-hidden"
              >
                {/* Code example header */}
                <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-border">
                  <span className="text-sm font-medium text-foreground">
                    {example.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    JavaScript
                  </span>
                </div>
                {/* Code block */}
                <pre className="p-4 overflow-x-auto bg-muted/30 text-sm leading-relaxed">
                  <code className="text-foreground font-mono whitespace-pre">
                    {example.code}
                  </code>
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Simple content formatter
 * Converts basic markdown patterns to HTML
 * Supports: headers, bold, italic, inline code, code blocks, lists, links, paragraphs
 * A full markdown parser (like remark/rehype) can be added later
 */
function formatContent(content: string): string {
  // If content already contains HTML tags, return as-is
  if (/<[a-z][\s\S]*>/i.test(content)) {
    return content;
  }

  // Basic markdown-to-HTML conversion
  let html = content;

  // Code blocks (```...```) — process first to avoid inner transformations
  html = html.replace(
    /```(?:\w+)?\n([\s\S]*?)```/g,
    "<pre><code>$1</code></pre>"
  );

  // Split into blocks (separated by double newlines)
  const blocks = html.split(/\n\n+/);
  const processedBlocks: string[] = [];

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    // Skip already processed pre blocks
    if (trimmed.startsWith("<pre")) {
      processedBlocks.push(trimmed);
      continue;
    }

    // Headers
    if (/^#{1,3}\s/.test(trimmed)) {
      let headerHtml = trimmed;
      headerHtml = headerHtml.replace(/^### (.+)$/gm, "<h3>$1</h3>");
      headerHtml = headerHtml.replace(/^## (.+)$/gm, "<h2>$1</h2>");
      headerHtml = headerHtml.replace(/^# (.+)$/gm, "<h1>$1</h1>");
      processedBlocks.push(headerHtml);
      continue;
    }

    // Unordered lists (lines starting with - or *)
    if (/^[\-\*]\s/.test(trimmed)) {
      const items = trimmed
        .split("\n")
        .filter((line) => /^[\-\*]\s/.test(line))
        .map((line) => `<li>${formatInline(line.replace(/^[\-\*]\s+/, ""))}</li>`);
      processedBlocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered lists (lines starting with numbers)
    if (/^\d+\.\s/.test(trimmed)) {
      const items = trimmed
        .split("\n")
        .filter((line) => /^\d+\.\s/.test(line))
        .map((line) => `<li>${formatInline(line.replace(/^\d+\.\s+/, ""))}</li>`);
      processedBlocks.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Default: paragraph
    processedBlocks.push(`<p>${formatInline(trimmed.replace(/\n/g, "<br/>"))}</p>`);
  }

  return processedBlocks.join("\n");
}

/**
 * Format inline markdown elements: bold, italic, inline code, links
 */
function formatInline(text: string): string {
  let result = text;

  // Links: [text](url)
  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  // Bold
  result = result.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  // Italic
  result = result.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Inline code
  result = result.replace(/`([^`]+)`/g, "<code>$1</code>");

  return result;
}
