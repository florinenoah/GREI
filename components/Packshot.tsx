import type { Product } from "@/lib/catalog";

export default function Packshot({ product, className = "" }: { product: Product; className?: string }) {
  return (
    <div className={`packshot ${className}`}>
      <img
        src={product.image}
        alt={`Photographie du soin ${product.name}`}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
