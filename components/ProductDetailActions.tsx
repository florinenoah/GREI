"use client";

import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { useStore } from "@/components/StoreProvider";
import { HeartIcon, MinusIcon, PlusIcon, WhatsAppIcon } from "@/components/Icons";

export default function ProductDetailActions({ product }: { product: Product }) {
  const { hydrated, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [qty, setQty] = useState(1);

  const saved = hydrated && isWishlisted(product.id);
  const whatsappNumber = process.env.NEXT_PUBLIC_GREI_WHATSAPP_NUMBER?.replace(/\D/g, "") || "237687686682";
  const message = `Bonjour GREI, je souhaite commander ou en savoir plus sur ${product.name} (quantité : ${qty}).`;

  return (
    <div className="detail-actions-block">
      <div className="detail-purchase-row">
        <div className="detail-qty-picker" aria-label="Quantité">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Diminuer la quantité"
          >
            <MinusIcon size={16} />
          </button>
          <span>{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => q + 1)}
            aria-label="Augmenter la quantité"
          >
            <PlusIcon size={16} />
          </button>
        </div>

        <button
          type="button"
          className="btn-primary detail-add-btn"
          onClick={() => addToCart(product, qty, true)}
        >
          Ajouter au panier
        </button>

        <button
          type="button"
          className={saved ? "detail-wish-btn active" : "detail-wish-btn"}
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <HeartIcon size={20} filled={saved} />
        </button>
      </div>

      <a
        className="btn-outline detail-whatsapp-link"
        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noreferrer"
      >
        <WhatsAppIcon size={18} />
        <span>Commander directement sur WhatsApp</span>
      </a>

      <p className="detail-reassurance">
        Paiement et modalités de livraison confirmés avec notre équipe avant toute validation.
      </p>
    </div>
  );
}
