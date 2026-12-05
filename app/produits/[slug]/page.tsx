import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice, getProduct, products } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import Packshot from "@/components/Packshot";
import ProductDetailActions from "@/components/ProductDetailActions";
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
              <h1>{product.name}</h1>
              <p className="detail-subtitle">{product.detail}</p>
              <strong className="detail-price">{formatPrice(product.price)}</strong>
              <p className="detail-intro">{product.audience}</p>

              <ProductDetailActions product={product} />

              <div className="detail-accordions">
                <details open>
                  <summary>Pour qui ce soin est conçu</summary>
                  <div className="accordion-body">
                    <p>{product.audience}</p>
                    <p>{product.skinNotes}</p>
                  </div>
                </details>

                <details>
                  <summary>Liste des ingrédients</summary>
                  <div className="accordion-body">
                    <p>{product.ingredients.join(" ")}</p>
                  </div>
                </details>

                <details>
                  <summary>Effets attendus sur la peau ou les cheveux</summary>
                  <div className="accordion-body">
                    <ul>
                      {product.benefits.map((benefit) => (
                        <li key={benefit}>{benefit}</li>
                      ))}
                    </ul>
                  </div>
                </details>

                <details>
                  <summary>Gestes d’application recommandés</summary>
                  <div className="accordion-body">
                    <p>{product.howTo}</p>
                  </div>
                </details>
              </div>

              <div className="formula-notice">
                Fiche de présentation : les compositions et conseils d’utilisation définitifs figurent sur l’emballage final avant commercialisation.
              </div>
            </div>
          </div>
        </section>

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
