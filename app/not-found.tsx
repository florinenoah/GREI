import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main id="top" className="info-page">
        <section className="info-hero-band info-hero-ivory">
          <div className="section-container info-hero-inner">
            <h1>Cette page semble introuvable.</h1>
            <p>
              Le lien suivi n’existe plus ou a été déplacé. Retrouvez nos soins et conseils depuis l’accueil ou la boutique.
            </p>
            <div className="info-actions-row">
              <Link href="/" className="btn-primary">
                Revenir à l’accueil
              </Link>
              <Link href="/boutique" className="btn-outline">
                Parcourir la boutique
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
