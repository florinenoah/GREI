"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { products } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { useStore } from "@/components/StoreProvider";
import SkinGuideSection from "@/components/SkinGuideSection";

const content: Record<
  "boutique" | "soins" | "cheveux",
  { title: string; intro: string; filter: (category: string) => boolean; image: string }
> = {
  boutique: {
    title: "Tous les essentiels de votre quotidien.",
    intro:
      "Parcourez nos soins visage et capillaires conçus pour accompagner chaque carnation, chaque sensibilité et chaque texture capillaire.",
    filter: () => true,
    image:
      "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1800&q=88",
  },
  soins: {
    title: "Des soins visage pensés pour votre peau.",
    intro:
      "Des formules douces qui accompagnent les peaux très claires, claires, medium, mates, foncées et très foncées selon leurs besoins réels.",
    filter: (category) => category !== "Cheveux",
    image:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=1800&q=88",
  },
  cheveux: {
    title: "Chaque texture capillaire trouve sa place.",
    intro:
      "Cheveux ondulés, bouclés, frisés, crépus ou lisses, portés au naturel ou en coiffure protectrice : explorez des soins dédiés au confort et à l’hydratation.",
    filter: (category) => category === "Cheveux",
    image:
      "https://images.unsplash.com/photo-1632765854612-9b02b6ec2b15?auto=format&fit=crop&w=1800&q=88",
  },
};

const hairTextures = [
  {
    title: "Cheveux lisses et étirés",
    image:
      "https://images.unsplash.com/photo-1645736279976-59f8fd22720c?auto=format&fit=crop&w=900&q=88",
    alt: "Portrait d’une femme aux cheveux longs et lisses",
  },
  {
    title: "Boucles définies et twist-out",
    image:
      "https://images.unsplash.com/photo-1535588706069-af8f2d837332?auto=format&fit=crop&w=900&q=88",
    alt: "Portrait d’une femme aux cheveux bouclés",
  },
  {
    title: "Frisures denses et volume afro",
    image:
      "https://images.unsplash.com/photo-1632765854612-9b02b6ec2b15?auto=format&fit=crop&w=900&q=88",
    alt: "Portrait d’une femme aux cheveux afro",
  },
  {
    title: "Tresses et coiffures protectrices",
    image:
      "https://images.unsplash.com/photo-1527203561188-dae1bc1a417f?auto=format&fit=crop&w=900&q=88",
    alt: "Portrait d’une femme portant des tresses",
  },
];

const boutiqueCategories = [
  "Tout",
  "Nettoyants",
  "Hydratants",
  "Sérums",
  "Protection",
  "Masques",
  "Cheveux",
];

function CollectionBody({ section }: { section: "boutique" | "soins" | "cheveux" }) {
  const searchParams = useSearchParams();
  const { setAssistantOpen } = useStore();
  const page = content[section];
  const initialParam = searchParams.get("categorie");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialParam && boutiqueCategories.includes(initialParam) ? initialParam : "Tout"
  );

  useEffect(() => {
    const param = searchParams.get("categorie");
    if (param && boutiqueCategories.includes(param)) {
      setSelectedCategory(param);
    } else if (!param) {
      setSelectedCategory("Tout");
    }
  }, [searchParams]);

  const baseCollection = useMemo(
    () => products.filter((product) => page.filter(product.category)),
    [page]
  );

  const visibleCollection = useMemo(() => {
    if (section !== "boutique" || selectedCategory === "Tout") return baseCollection;
    return baseCollection.filter((product) => product.category === selectedCategory);
  }, [baseCollection, section, selectedCategory]);

  return (
    <main id="top" className="collection-page">
      <section
        className="collection-hero-band"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(25, 34, 28, 0.72), rgba(25, 34, 28, 0.18)), url("${page.image}")`,
        }}
      >
        <div className="section-container collection-hero-copy">
          <h1>{page.title}</h1>
          <p>{page.intro}</p>
        </div>
      </section>

      {section === "cheveux" && (
        <section className="textures-band" aria-label="Textures capillaires accompagnées">
          <div className="section-container">
            <div className="section-header-row">
              <div>
                <h2>Chaque texture mérite un geste respectueux.</h2>
                <p className="section-lead">
                  Des cheveux naturels aux coiffures protectrices, nos soins accompagnent vos habitudes quotidiennes sans alourdir la fibre.
                </p>
              </div>
            </div>
            <div className="textures-grid">
              {hairTextures.map((texture) => (
                <figure key={texture.title} className="texture-figure">
                  <div className="texture-image-wrap">
                    <img src={texture.image} alt={texture.alt} loading="lazy" decoding="async" />
                  </div>
                  <figcaption>{texture.title}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="catalog-band">
        <div className="section-container">
          <div className="catalog-toolbar">
            <div>
              <h2>
                {section === "boutique" && selectedCategory !== "Tout"
                  ? `${selectedCategory} sélectionnés`
                  : "Notre sélection de soins"}
              </h2>
              <p className="catalog-count">
                {visibleCollection.length} {visibleCollection.length > 1 ? "soins disponibles" : "soin disponible"}
              </p>
            </div>

            <button
              type="button"
              className="btn-outline"
              onClick={() => setAssistantOpen(true)}
            >
              Demander un conseil personnalisé
            </button>
          </div>

          {section === "boutique" && (
            <div className="category-tabs" role="tablist" aria-label="Filtrer par catégorie">
              {boutiqueCategories.map((category) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  key={category}
                  className={selectedCategory === category ? "category-tab active" : "category-tab"}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          )}

          <div className="catalog-grid">
            {visibleCollection.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>

          <p className="catalog-disclaimer">
            Les photographies présentées illustrent la gamme GREI avant l’impression des étiquettes définitives. Besoin d’aide pour composer votre routine ?{" "}
            <Link href="/compte">Complétez votre profil peau dans votre espace compte.</Link>
          </p>
        </div>
      </section>

      {section === "soins" && <SkinGuideSection />}
    </main>
  );
}

export default function CollectionPage({ section }: { section: "boutique" | "soins" | "cheveux" }) {
  return (
    <div className="page-shell">
      <SiteHeader />
      <Suspense fallback={<main className="collection-page"><div className="section-container"><p>Chargement de la collection...</p></div></main>}>
        <CollectionBody section={section} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
