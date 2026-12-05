"use client";

import Link from "next/link";
import { formatPrice, type Product } from "@/lib/catalog";
import { useStore } from "@/components/StoreProvider";
import Packshot from "@/components/Packshot";
import { HeartIcon, PlusIcon } from "@/components/Icons";

export default function ProductCard({ product }: { product: Product }) {
  const { hydrated, addToCart, toggleWishlist, isWishlisted } = useStore();
  const saved = hydrated && isWishlisted(product.id);

  return (
    <article className="product-card">
      <div className="product-media">
        <Link href={`/produits/${product.slug}`} className="product-media-link" aria-label={`Découvrir ${product.name}`}>
          <Packshot product={product} />
        </Link>
        <button
          type="button"
          className={saved ? "product-wish-btn active" : "product-wish-btn"}
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Retirer ${product.name} des favoris` : `Ajouter ${product.name} aux favoris`}
        >
          <HeartIcon size={18} filled={saved} />
        </button>
        <button
          type="button"
          className="product-quick-btn"
          onClick={() => addToCart(product, 1, true)}
        >
          <PlusIcon size={16} />
          <span>Ajouter au panier</span>
        </button>
      </div>

      <div className="product-meta">
        <div className="product-meta-top">
          <h3>
            <Link href={`/produits/${product.slug}`}>{product.name}</Link>
          </h3>
          <strong className="product-price">{formatPrice(product.price)}</strong>
        </div>
        <p className="product-detail-line">{product.detail}</p>
        {product.highlight && <span className="product-highlight-note">{product.highlight}</span>}
      </div>
    </article>
  );
}
