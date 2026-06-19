import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/app/page-header";
import { ConfirmDelete } from "@/components/app/confirm-delete";
import { BragDocEditor } from "@/components/brag-docs/brag-doc-editor";
import { Badge } from "@/components/ui/badge";
import { deleteGeneratedDoc } from "@/lib/actions/generated-docs";
import { getEntitlements } from "@/lib/billing/queries";
import { docFormatLabel } from "@/lib/constants";
import { getGeneratedDoc } from "@/lib/queries/generated-docs";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Brag doc" };

export default async function BragDocDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const doc = await getGeneratedDoc(id, user.id);
  if (!doc) notFound();

  const { canExport } = await getEntitlements(user.id);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={doc.title}>
        <ConfirmDelete
          action={deleteGeneratedDoc.bind(null, id)}
          title="Delete this document?"
          description="The generated document will be removed. Your wins are not affected."
          successMessage="Document deleted."
          redirectTo="/brag-docs"
        />
      </PageHeader>

      <div className="mb-4">
        <Badge variant="secondary">{docFormatLabel(doc.format)}</Badge>
      </div>

      <BragDocEditor
        doc={{ id: doc.id, title: doc.title, content: doc.content }}
        canExport={canExport}
      />
    </div>
  );
}
