"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice, type Product } from "@/lib/catalog";
import { useStore } from "@/components/StoreProvider";
import Packshot from "@/components/Packshot";
import { HeartIcon, PlusIcon } from "@/components/Icons";

export default function ProductCard({ product }: { product: Product }) {
  const { hydrated, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [wishlistError, setWishlistError] = useState("");
  const saved = hydrated && isWishlisted(product.id);

  async function handleWishlistToggle() {
    try {
      await toggleWishlist(product.id);
      setWishlistError("");
    } catch (error) {
      setWishlistError(error instanceof Error ? error.message : "Le favori n’a pas pu être enregistré.");
    }
  }

  return (
    <article className="product-card">
      <div className="product-media">
        <Link href={`/produits/${product.slug}`} className="product-media-link" aria-label={`Découvrir ${product.name}`}>
          <Packshot product={product} />
        </Link>
        <button
          type="button"
          className={saved ? "product-wish-btn active" : "product-wish-btn"}
          onClick={() => void handleWishlistToggle()}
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
        <span className="product-brand">{product.brand}</span>
        <div className="product-meta-top">
          <h3>
            <Link href={`/produits/${product.slug}`}>{product.name}</Link>
          </h3>
          <strong className="product-price">{formatPrice(product.price)}</strong>
        </div>
        <p className="product-detail-line">{product.detail}</p>
        {product.highlight && <span className="product-highlight-note">{product.highlight}</span>}
        <span className={`product-availability ${product.availability === "Disponible" ? "available" : ""}`}>
          {product.availability === "À confirmer" ? "Stock à confirmer" : product.availability}
        </span>
        <Link className="product-view-details" href={`/produits/${product.slug}`}>
          Consulter les détails
        </Link>
        {wishlistError && <p className="form-error" role="status">{wishlistError}</p>}
      </div>
    </article>
  );
}
