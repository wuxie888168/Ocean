import { ContentDetailPage } from "@/components/site/ContentDetailPage";

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ContentDetailPage slug={slug} />;
}
