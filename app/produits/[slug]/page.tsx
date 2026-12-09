import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice, getProduct, products } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import Packshot from "@/components/Packshot";
import ProductDetailActions from "@/components/ProductDetailActions";
import ProductReviews from "@/components/ProductReviews";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ChevronRightIcon } from "@/components/Icons";

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const sameCategory = products.filter((item) => item.category === product.category && item.slug !== product.slug);
  const others = products.filter((item) => item.category !== product.category && item.slug !== product.slug);
  const related = [...sameCategory, ...others].slice(0, 4);

  return (
    <div className="page-shell">
      <SiteHeader />

      <main id="top" className="product-page">
        <nav className="breadcrumbs" aria-label="Fil d’Ariane">
          <Link href="/">Accueil</Link>
          <ChevronRightIcon size={15} />
          <Link href={product.category === "Cheveux" ? "/cheveux" : "/soins"}>
            {product.category === "Cheveux" ? "Cheveux" : "Soins visage"}
          </Link>
          <ChevronRightIcon size={15} />
          <span aria-current="page">{product.name}</span>
        </nav>

        <section className="product-detail-band">
          <div className="product-detail-grid">
            <div className="product-detail-media">
              <div className="product-detail-frame">
                <Packshot product={product} />
              </div>
              <p className="media-caption">
                Photographie de présentation indicative pour {product.name}.
              </p>
            </div>

            <div className="product-detail-content">
              <span className="detail-brand">{product.brand}</span>
              <h1>{product.name}</h1>
              <p className="detail-subtitle">{product.detail}</p>
              <strong className="detail-price">{formatPrice(product.price)}</strong>
              <p className="detail-intro">{product.function} {product.audience}</p>

              <dl className="product-detail-facts">
                <div>
                  <dt>Contenance</dt>
                  <dd>{product.volume}</dd>
                </div>
                <div>
                  <dt>Type de peau</dt>
                  <dd>{product.skinTypes.length ? product.skinTypes.join(", ") : "Sans objet — soin capillaire"}</dd>
                </div>
                <div>
                  <dt>Préoccupation</dt>
                  <dd>{product.concerns.join(", ")}</dd>
                </div>
                <div>
                  <dt>Disponibilité</dt>
                  <dd>{product.availability === "À confirmer" ? "À confirmer avec GREI" : product.availability}</dd>
                </div>
              </dl>

              <ProductDetailActions product={product} />

              <div className="detail-accordions">
                <details open>
                  <summary>À quoi sert ce produit ?</summary>
                  <div className="accordion-body">
                    <p>{product.function}</p>
                    <p>{product.audience}</p>
                  </div>
                </details>

                <details>
                  <summary>Actifs principaux</summary>
                  <div className="accordion-body">
                    <p>{product.activeIngredients.join(" ")}</p>
                  </div>
                </details>

                <details>
                  <summary>Liste des ingrédients</summary>
                  <div className="accordion-body">
                    <p>{product.ingredients.join(" ")}</p>
                  </div>
                </details>

                <details>
                  <summary>Comment l’intégrer à votre routine</summary>
                  <div className="accordion-body">
                    <p>{product.howTo}</p>
                  </div>
                </details>

                <details>
                  <summary>Précautions d’utilisation</summary>
                  <div className="accordion-body">
                    <p>{product.precautions}</p>
                    <p>{product.skinNotes}</p>
                  </div>
                </details>
              </div>

              <div className="formula-notice">
                Fiche de présentation : les compositions et conseils d’utilisation définitifs figurent sur l’emballage final avant commercialisation.
              </div>
            </div>
          </div>
        </section>

        <ProductReviews productId={product.id} />

        <section className="related-band">
          <div className="section-container">
            <div className="section-header-row">
              <div>
                <h2>Compléter votre routine quotidienne</h2>
                <p className="section-lead">
                  Des soins pensés pour s’associer harmonieusement selon vos besoins du moment.
                </p>
              </div>
              <Link href="/boutique" className="btn-outline">
                Voir toute la boutique
              </Link>
            </div>
            <div className="catalog-grid">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
