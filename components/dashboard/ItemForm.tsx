"use client";

import { useRouter } from "next/navigation";
import ContentEditor from "./ContentEditor";
import { useToast } from "@/components/Toast";

type FieldDef = {
  key: string;
  label: string;
  type: "text" | "textarea" | "date" | "url" | "tags" | "media";
  required?: boolean;
  mediaCategory?: string;
};

interface Props {
  typeKey: string;
  routeSegment: string;
  fieldsSchema: FieldDef[];
  itemId?: string;
  initialTitle?: string;
  initialData?: Record<string, any>;
  initialVisibility?: "PUBLIC" | "PRIVATE" | "DRAFT" | "ARCHIVED";
}

export default function ItemForm({ typeKey, routeSegment, fieldsSchema, itemId, initialTitle, initialData, initialVisibility }: Props) {
  const router = useRouter();
  const { show } = useToast();

  return (
    <ContentEditor
      typeKey={typeKey}
      fieldsSchema={fieldsSchema}
      itemId={itemId}
      initialTitle={initialTitle}
      initialData={initialData}
      initialVisibility={initialVisibility}
      onSaved={() => {
        show(itemId ? "Changes saved." : "Item created.");
        router.push(`/dashboard/${routeSegment}`);
        router.refresh();
      }}
    />
  );
}
