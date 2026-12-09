import { notFound } from "next/navigation";
import CollectionPage from "@/components/CollectionPage";
import InformationPage from "@/components/InformationPage";

const sections = ["boutique", "soins", "cheveux"] as const;
const informationPages = ["journal", "histoire", "livraison", "faq", "dermatologie", "premium"] as const;

export function generateStaticParams() {
  return [...sections, ...informationPages].map((section) => ({ section }));
}

export default async function SectionRoute({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (sections.includes(section as (typeof sections)[number])) {
    return <CollectionPage section={section as (typeof sections)[number]} />;
  }
  if (informationPages.includes(section as (typeof informationPages)[number])) {
    return <InformationPage slug={section as (typeof informationPages)[number]} />;
  }
  notFound();
}
