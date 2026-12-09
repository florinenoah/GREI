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
      "Parcourez nos soins visage et capillaires conçus pour accompagner chaque type de peau, chaque sensibilité et chaque texture capillaire.",
    filter: () => true,
    image:
      "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=1800&q=88",
  },
  soins: {
    title: "Des soins visage pensés pour votre peau.",
    intro:
      "Des formules douces à choisir selon le type de peau et les besoins ressentis au quotidien.",
    filter: (category) => category !== "Cheveux",
    image:
      "https://images.pexels.com/photos/6728433/pexels-photo-6728433.jpeg",
  },
  cheveux: {
    title: "Chaque texture capillaire trouve sa place.",
    intro:
      "Des boucles 3A aux textures serrées 4C, portées au naturel ou en coiffure protectrice : explorez des soins dédiés au confort et à l’hydratation.",
    filter: (category) => category === "Cheveux",
    image:
      "https://images.unsplash.com/photo-1632765854612-9b02b6ec2b15?auto=format&fit=crop&w=1800&q=88",
  },
};

const hairTextures = [
  {
    type: "3A",
    title: "Boucles larges et souples",
    image:
      "https://i.pinimg.com/736x/51/dd/4f/51dd4f2ffcfa0f477469cb8e1fe81b10.jpg",
    alt: "Illustration de boucles larges de type 3A",
  },
  {
    type: "3B",
    title: "Boucles rebondies et resserrées",
    image:
      "https://i.pinimg.com/1200x/b9/6c/6a/b96c6a78920ba81066232a0f796db37d.jpg",
    alt: "Illustration de boucles rebondies de type 3B",
  },
  {
    type: "3C",
    title: "Boucles serrées en tire-bouchon",
    image:
      "https://i.pinimg.com/1200x/5a/bf/a1/5abfa12ee2a8de60df545e23d33cecb2.jpg",
    alt: "Illustration de boucles serrées de type 3C",
  },
  {
    type: "4A",
    title: "Boucles très serrées en S",
    image:
      "https://i.pinimg.com/736x/ac/f9/b2/acf9b25ec8ce386cae5bc8e2a2e4fc10.jpg",
    alt: "Illustration de boucles très serrées de type 4A",
  },
  {
    type: "4B",
    title: "Zigzags denses et définis",
    image:
      "https://i.pinimg.com/736x/19/43/ef/1943ef1eb64ad51e7b3d12b66fb4d9a5.jpg",
    alt: "Illustration de texture en zigzag de type 4B",
  },
  {
    type: "4C",
    title: "Texture très serrée et délicate",
    image:
      "https://i.pinimg.com/1200x/31/0c/4f/310c4f6f7688d0daf35125316f46df6f.jpg",
    alt: "Illustration de texture très serrée de type 4C",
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

const skinTypeOptions = ["Normale", "Sèche", "Grasse", "Mixte", "Sensible"];
const priceRanges = [
  { value: "all", label: "Tous les prix" },
  { value: "under-10000", label: "Moins de 10 000 FCFA" },
  { value: "10000-15000", label: "10 000 à 14 999 FCFA" },
  { value: "15000-20000", label: "15 000 à 20 000 FCFA" },
  { value: "over-20000", label: "Plus de 20 000 FCFA" },
];

function CollectionBody({ section }: { section: "boutique" | "soins" | "cheveux" }) {
  const searchParams = useSearchParams();
  const { setAssistantOpen } = useStore();
  const page = content[section];
  const initialParam = searchParams.get("categorie");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialParam && boutiqueCategories.includes(initialParam) ? initialParam : "Tout"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("Toutes");
  const [selectedSkinType, setSelectedSkinType] = useState("Tous");
  const [selectedConcern, setSelectedConcern] = useState("Toutes");
  const [selectedPriceRange, setSelectedPriceRange] = useState("all");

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

  const brandOptions = Array.from(new Set(baseCollection.map((product) => product.brand))).sort();
  const concernOptions = Array.from(new Set(baseCollection.flatMap((product) => product.concerns))).sort();

  const visibleCollection = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("fr-FR");
    return baseCollection.filter((product) => {
      if (section === "boutique" && selectedCategory !== "Tout" && product.category !== selectedCategory) return false;
      if (selectedBrand !== "Toutes" && product.brand !== selectedBrand) return false;
      if (section !== "cheveux" && selectedSkinType !== "Tous" && !product.skinTypes.includes(selectedSkinType)) return false;
      if (selectedConcern !== "Toutes" && !product.concerns.includes(selectedConcern)) return false;
      if (query && ![
        product.name,
        product.brand,
        product.category,
        product.detail,
        product.audience,
        ...product.skinTypes,
        ...product.concerns,
      ].join(" ").toLocaleLowerCase("fr-FR").includes(query)) return false;
      if (selectedPriceRange === "under-10000" && product.price >= 10000) return false;
      if (selectedPriceRange === "10000-15000" && (product.price < 10000 || product.price >= 15000)) return false;
      if (selectedPriceRange === "15000-20000" && (product.price < 15000 || product.price > 20000)) return false;
      if (selectedPriceRange === "over-20000" && product.price <= 20000) return false;
      return true;
    });
  }, [baseCollection, searchQuery, section, selectedBrand, selectedCategory, selectedConcern, selectedPriceRange, selectedSkinType]);

  function clearFilters() {
    setSelectedCategory("Tout");
    setSearchQuery("");
    setSelectedBrand("Toutes");
    setSelectedSkinType("Tous");
    setSelectedConcern("Toutes");
    setSelectedPriceRange("all");
  }

  return (
    <main id="top" className="collection-page">
      <section
        className="collection-hero-band"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(25, 34, 28, 0.72), rgba(25, 34, 28, 0.18)), url("${page.image}")`,
        }}
      >
        <div className="section-container collection-hero-copy">
          <span className="hero-eyebrow">Le rituel GREI, tout en douceur</span>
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
                  Des boucles 3A aux textures serrées 4C, découvrez des repères pour mieux comprendre vos cheveux et choisir des soins adaptés.
                </p>
              </div>
            </div>
            <div className="textures-grid">
              {hairTextures.map((texture) => (
                <figure key={texture.title} className="texture-figure">
                  <div className="texture-image-wrap">
                    <img src={texture.image} alt={texture.alt} loading="lazy" decoding="async" />
                  </div>
                  <figcaption>
                    <strong>{texture.type}</strong>
                    <span>{texture.title}</span>
                  </figcaption>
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
                {visibleCollection.length} {visibleCollection.length > 1 ? "produits trouvés" : "produit trouvé"}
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

          <div className="catalog-filters">
            <label className="catalog-search">
              <span>Rechercher un produit</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Nom, besoin, type de peau..."
              />
            </label>
            <label>
              <span>Marque</span>
              <select value={selectedBrand} onChange={(event) => setSelectedBrand(event.target.value)}>
                <option value="Toutes">Toutes les marques</option>
                {brandOptions.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
              </select>
            </label>
            {section !== "cheveux" && (
              <label>
                <span>Type de peau</span>
                <select value={selectedSkinType} onChange={(event) => setSelectedSkinType(event.target.value)}>
                  <option value="Tous">Tous les types</option>
                  {skinTypeOptions.map((skinType) => <option key={skinType} value={skinType}>{skinType}</option>)}
                </select>
              </label>
            )}
            <label>
              <span>Préoccupation</span>
              <select value={selectedConcern} onChange={(event) => setSelectedConcern(event.target.value)}>
                <option value="Toutes">Toutes les préoccupations</option>
                {concernOptions.map((concern) => <option key={concern} value={concern}>{concern}</option>)}
              </select>
            </label>
            <label>
              <span>Gamme de prix</span>
              <select value={selectedPriceRange} onChange={(event) => setSelectedPriceRange(event.target.value)}>
                {priceRanges.map((range) => <option key={range.value} value={range.value}>{range.label}</option>)}
              </select>
            </label>
            <button type="button" className="btn-outline catalog-reset-btn" onClick={clearFilters}>
              Effacer les filtres
            </button>
          </div>

          <div className="catalog-grid">
            {visibleCollection.length ? visibleCollection.map((product) => (
              <ProductCard key={product.slug} product={product} />
            )) : (
              <p className="catalog-empty-state">Aucun produit ne correspond à ces critères. Modifiez ou effacez vos filtres.</p>
            )}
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
