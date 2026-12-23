import { notFound } from "next/navigation";
import { getPublishedBySlug } from "@/lib/content";
import { getLocale } from "@/lib/i18n";
import { guardPublicAccess } from "@/lib/guard";

export default async function CmsPage({ params }: { params: Promise<{ slug: string }> }) {
  await guardPublicAccess();
  const { slug } = await params;
  const page = await getPublishedBySlug(slug, await getLocale());
  if (!page || page.type !== "PAGE") notFound();
  return (
    <div className="shell">
      <div className="panel">
        <h1>{page.displayName}</h1>
        <p>{page.displayDescription}</p>
      </div>
    </div>
  );
}
