"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import {
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  Loader2,
  Lock,
  Pencil,
  Printer,
  Save,
} from "lucide-react";
import { toast } from "sonner";

import { updateGeneratedDoc } from "@/lib/actions/generated-docs";
import { Markdown } from "@/components/brag-docs/markdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "cookd-document"
  );
}

export function BragDocEditor({
  doc,
  canExport = true,
}: {
  doc: { id: string; title: string; content: string };
  canExport?: boolean;
}) {
  const [title, setTitle] = useState(doc.title);
  const [content, setContent] = useState(doc.content);
  const [copied, setCopied] = useState(false);
  const [saving, startSaving] = useTransition();
  const printRef = useRef<HTMLDivElement>(null);

  const dirty = title !== doc.title || content !== doc.content;

  function handleSave() {
    startSaving(async () => {
      const res = await updateGeneratedDoc(doc.id, { title, content });
      if (!res.ok) {
        toast.error("Could not save your changes.");
        return;
      }
      toast.success("Saved.");
    });
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Copied as Markdown.");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy. Select the text and copy manually.");
    }
  }

  async function handleCopyFormatted() {
    const html = printRef.current?.innerHTML;
    if (!html) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([content], { type: "text/plain" }),
        }),
      ]);
      toast.success("Copied with formatting — paste into a doc or email.");
    } catch {
      await navigator.clipboard.writeText(content);
      toast.success("Copied as Markdown.");
    }
  }

  function handleDownload() {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(title)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handlePrint() {
    const previous = document.title;
    document.title = title;
    window.addEventListener(
      "afterprint",
      () => {
        document.title = previous;
      },
      { once: true },
    );
    window.print();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button variant="outline" onClick={handleCopy}>
          {copied ? (
            <Check data-icon="inline-start" />
          ) : (
            <Copy data-icon="inline-start" />
          )}
          Copy
        </Button>
        <Button variant="outline" onClick={handleDownload}>
          <Download data-icon="inline-start" />
          Markdown
        </Button>
        {canExport ? (
          <>
            <Button variant="outline" onClick={handleCopyFormatted}>
              <FileText data-icon="inline-start" />
              Copy formatted
            </Button>
            <Button variant="outline" onClick={handlePrint}>
              <Printer data-icon="inline-start" />
              Download PDF
            </Button>
          </>
        ) : (
          <Button variant="outline" render={<Link href="/billing" />}>
            <Lock data-icon="inline-start" />
            Unlock PDF &amp; formatted
          </Button>
        )}
        <Button onClick={handleSave} disabled={!dirty || saving}>
          {saving ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <Save data-icon="inline-start" />
          )}
          Save
        </Button>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="docTitle">Title</FieldLabel>
            <Input
              id="docTitle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>

          <Tabs defaultValue="edit">
            <TabsList>
              <TabsTrigger value="edit">
                <Pencil data-icon="inline-start" />
                Edit
              </TabsTrigger>
              <TabsTrigger value="preview">
                <Eye data-icon="inline-start" />
                Preview
              </TabsTrigger>
            </TabsList>
            <TabsContent value="edit" className="mt-3">
              <Field>
                <FieldLabel htmlFor="docContent" className="sr-only">
                  Content (Markdown)
                </FieldLabel>
                <Textarea
                  id="docContent"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[28rem] font-mono text-sm leading-relaxed"
                />
              </Field>
            </TabsContent>
            <TabsContent value="preview" className="mt-3">
              <div className="min-h-[28rem] rounded-lg border bg-card p-6">
                <Markdown content={content} />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Always-mounted source for print + formatted copy. */}
      <div ref={printRef} className="print-document">
        <Markdown content={content} />
      </div>
    </div>
  );
}
