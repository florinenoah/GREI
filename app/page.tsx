"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { products } from "@/lib/catalog";
import { useStore } from "@/components/StoreProvider";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import ProductCard from "@/components/ProductCard";
import SkinGuideSection from "@/components/SkinGuideSection";
import BeautyWheel from "@/components/BeautyWheel";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/Icons";

const categories = [
  {
    title: "Nettoyants",
    subtitle: "Un nettoyage quotidien qui respecte la barrière de votre peau.",
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1100&q=88",
    href: "/boutique?categorie=Nettoyants",
  },
  {
    title: "Hydratants",
    subtitle: "Des textures confortables pour préserver la souplesse chaque matin.",
    image:
      "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=1100&q=88",
    href: "/boutique?categorie=Hydratants",
  },
  {
    title: "Sérums",
    subtitle: "Des formules ciblées pour accompagner l’éclat naturel de la peau.",
    image:
      "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1100&q=88",
    href: "/boutique?categorie=Sérums",
  },
  {
    title: "Protection",
    subtitle: "Une protection solaire transparente pour accompagner votre routine quotidienne.",
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1100&q=88",
    href: "/boutique?categorie=Protection",
  },
];

const careUniverses = [
  {
    title: "Skincare",
    categories: [
      { name: "Nettoyants visage", href: "/boutique?categorie=Nettoyants" },
      { name: "Sérums", href: "/boutique?categorie=Sérums" },
      { name: "Crèmes hydratantes", href: "/boutique?categorie=Hydratants" },
      { name: "Crèmes de nuit" },
      { name: "Masques", href: "/boutique?categorie=Masques" },
      { name: "Exfoliants" },
      { name: "Baumes à lèvres" },
      { name: "Contour des yeux" },
      { name: "Brumes visage" },
    ],
  },
  {
    title: "Protection solaire",
    categories: [
      { name: "Crème solaire SPF 30/50", href: "/boutique?categorie=Protection" },
      { name: "Stick solaire" },
      { name: "Brume solaire" },
      { name: "Baume lèvres SPF" },
    ],
  },
  {
    title: "Body Care",
    categories: [
      { name: "Gel douche" },
      { name: "Savon" },
      { name: "Gommage corps" },
      { name: "Lait corporel" },
      { name: "Beurre corporel" },
      { name: "Huile corporelle" },
      { name: "Déodorant" },
    ],
  },
  {
    title: "Hair Care",
    categories: [
      { name: "Shampooing" },
      { name: "Après-shampooing" },
      { name: "Masque capillaire" },
      { name: "Leave-in conditioner", href: "/cheveux" },
      { name: "Crème coiffante" },
      { name: "Gel coiffant" },
      { name: "Mousse coiffante" },
      { name: "Huile pour cheveux", href: "/cheveux" },
      { name: "Sérum anti-frisottis" },
      { name: "Spray protecteur de chaleur" },
    ],
  },
];

const heroSlides = [
  {
    image:
      "https://plus.unsplash.com/premium_photo-1683147876693-ea495fbc6eea?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    title: "Des soins qui respectent votre équilibre naturel.",
    lead: "Des essentiels pensés pour respecter les peaux sensibles et votre rythme quotidien.",
    ctaLabel: "Découvrir la boutique",
    ctaHref: "/boutique",
  },
  {
    image:
      "https://images.unsplash.com/photo-1648203276014-20f97ba1f817?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    title: "Le geste juste, au rythme de votre peau.",
    lead: "Découvrez les gestes adaptés à votre type de peau et à vos sensations au quotidien.",
    ctaLabel: "Explorer les soins visage",
    ctaHref: "/soins",
  },
  {
    image:
      "https://images.unsplash.com/photo-1632765854612-9b02b6ec2b15?auto=format&fit=crop&w=2000&q=90",
    title: "Des soins capillaires pour chaque texture.",
    lead: "Cheveux ondulés, bouclés, frisés, crépus ou en coiffure protectrice : hydrater et protéger sans alourdir.",
    ctaLabel: "Voir la gamme cheveux",
    ctaHref: "/cheveux",
  },
  {
    image:
      "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=2000&q=90",
    title: "Votre espace personnel, clair et apaisé.",
    lead: "Enregistrez votre profil peau et cheveux, retrouvez vos favoris et préparez vos commandes en un instant.",
    ctaLabel: "Ouvrir mon compte",
    ctaHref: "/compte",
  },
];

const routineShortcuts = [
  "Nettoyants",
  "Hydratants",
  "Sérums",
  "Protection",
  "Masques",
  "Cheveux",
];

const shopFilterCategories = [
  "Tout",
  "Nettoyants",
  "Hydratants",
  "Sérums",
  "Protection",
  "Masques",
  "Cheveux",
];

export default function Home() {
  const { setAssistantOpen } = useStore();
  const [slide, setSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState("Tout");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSaved, setNewsletterSaved] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  const visibleProducts = useMemo(() => {
    return activeCategory === "Tout"
      ? products
      : products.filter((product) => product.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % heroSlides.length);
    }, 6800);
    return () => window.clearInterval(timer);
  }, []);

  function chooseCategory(category: string) {
    setActiveCategory(category);
    document.getElementById("boutique-accueil")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleNewsletter(event: FormEvent) {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSaved(true);
    setNewsletterEmail("");
  }

  return (
    <div className="page-shell">
      <SiteHeader />

      <main id="top">
        <section className="hero-band" aria-label="Présentation GREI">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide}
              className="hero-backdrop"
              style={{ backgroundImage: `url("${heroSlides[slide].image}")` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              role="img"
              aria-label={heroSlides[slide].title}
            />
          </AnimatePresence>
          <div className="hero-gradient" />

          <div className="section-container hero-content">
            <span className="hero-eyebrow">La peau d’abord, toujours</span>
            <h1>{heroSlides[slide].title}</h1>
            <p className="hero-lead">{heroSlides[slide].lead}</p>
            <div className="hero-actions">
              <Link href={heroSlides[slide].ctaHref} className="btn-light">
                {heroSlides[slide].ctaLabel}
              </Link>
              <Link href="/soins#guide-peau" className="btn-ghost-light">
                Identifier mon type de peau
              </Link>
            </div>
          </div>

          <div className="hero-controls">
            <div className="hero-progress" role="tablist" aria-label="Choisir une diapositive">
              {heroSlides.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  role="tab"
                  aria-selected={slide === index}
                  aria-label={`Diapositive ${index + 1} sur ${heroSlides.length}`}
                  className={slide === index ? "hero-bar active" : "hero-bar"}
                  onClick={() => setSlide(index)}
                />
              ))}
            </div>

            <div className="hero-nav-chevrons">
              <button
                type="button"
                aria-label="Diapositive précédente"
                onClick={() => setSlide((slide + heroSlides.length - 1) % heroSlides.length)}
              >
                <ChevronLeftIcon size={20} />
              </button>
              <button
                type="button"
                aria-label="Diapositive suivante"
                onClick={() => setSlide((slide + 1) % heroSlides.length)}
              >
                <ChevronRightIcon size={20} />
              </button>
            </div>
          </div>
        </section>

        <SkinGuideSection />

        <section className="categories-band" id="categories">
          <div className="section-container">
            <div className="section-header-row">
              <div>
                <span className="section-eyebrow">Le bon geste, au bon moment</span>
                <h2>Choisissez le soin adapté à votre moment.</h2>
                <p className="section-lead">
                  Quatre familles essentielles pour construire une routine sereine, du nettoyage matinal à la protection solaire.
                </p>
              </div>
              <Link href="/boutique" className="btn-outline">
                Voir toute la gamme
              </Link>
            </div>

            <div className="categories-grid">
              {categories.map((category) => (
                <Link key={category.title} href={category.href} className="category-tile">
                  <div className="category-media">
                    <img src={category.image} alt={category.title} loading="lazy" />
                  </div>
                  <div className="category-caption">
                    <h3>{category.title}</h3>
                    <p>{category.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="care-universes-band" aria-labelledby="care-universes-heading">
          <div className="section-container">
            <div className="section-header-row">
              <div>
                <span className="section-eyebrow">Une routine, à votre façon</span>
                <h2 id="care-universes-heading">Explorez les univers de soin GREI.</h2>
                <p className="section-lead">
                  Les références disponibles ouvrent leur collection. Les autres catégories sont indiquées « À venir ».
                </p>
              </div>
            </div>
            <div className="care-universes-grid">
              {careUniverses.map((universe) => (
                <article className="care-universe-card" key={universe.title}>
                  <h3>{universe.title}</h3>
                  <ul>
                    {universe.categories.map((category) => (
                      <li key={category.name}>
                        {category.href ? (
                          <Link href={category.href} className="care-category-link">
                            {category.name}
                            <ChevronRightIcon size={16} />
                          </Link>
                        ) : (
                          <span className="care-category-upcoming">
                            {category.name}
                            <small>À venir</small>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="spectrum-band">
          <div className="section-container spectrum-split">
            <div className="spectrum-copy">
              <h2>Chaque type de peau mérite une routine qui lui ressemble.</h2>
              <p>
                Peau sèche, grasse, mixte, normale ou sensible : apprenez à reconnaître ses besoins et choisissez des gestes doux, sans la décaper.
              </p>
              <div className="spectrum-links">
                <Link href="/soins#guide-peau" className="btn-primary">
                  Faire le quiz peau
                </Link>
                <Link href="/cheveux" className="btn-outline">
                  Découvrir les soins capillaires
                </Link>
              </div>
            </div>

            <div className="spectrum-photos">
              <div className="spectrum-photo-tall">
                <img
                  src="https://images.pexels.com/photos/31914689/pexels-photo-31914689.jpeg"
                  alt="Soin du visage appliqué en douceur"
                  loading="lazy"
                />
              </div>
              <div className="spectrum-photo-tall">
                <img
                  src="https://plus.unsplash.com/premium_photo-1683147876693-ea495fbc6eea?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                  alt="Portrait d’une femme prenant soin de sa peau"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="routine-band" id="routine">
          <div className="section-container routine-split">
            <div className="routine-media">
              <img
                src="https://images.pexels.com/photos/31914689/pexels-photo-31914689.jpeg"
                alt="Application douce d’un soin du visage"
                loading="lazy"
              />
            </div>

            <div className="routine-panel">
              <h2>Composer votre rituel selon vos envies du jour.</h2>
              <p className="section-lead">
                Sélectionnez une catégorie ci-dessous pour filtrer directement la vitrine des soins disponibles.
              </p>

              <div className="routine-shortcuts">
                {routineShortcuts.map((label) => (
                  <button
                    type="button"
                    key={label}
                    className="routine-shortcut-btn"
                    onClick={() => chooseCategory(label)}
                  >
                    <span>{label}</span>
                    <ChevronRightIcon size={18} />
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="btn-primary"
                onClick={() => chooseCategory("Tout")}
              >
                Afficher tous les soins
              </button>
            </div>
          </div>
        </section>

        <section className="shop-band" id="boutique-accueil">
          <div className="section-container">
            <div className="shop-header-row">
              <div>
                <span className="section-eyebrow">Les favoris de votre routine</span>
                <h2>
                  {activeCategory === "Tout"
                    ? "Des essentiels pensés pour votre quotidien."
                    : `Nos soins de la gamme ${activeCategory.toLocaleLowerCase("fr-FR")}.`}
                </h2>
                <p className="section-lead">
                  {visibleProducts.length} {visibleProducts.length > 1 ? "formules présentées" : "formule présentée"}.
                </p>
              </div>

              <div className="rail-chevrons">
                <button
                  type="button"
                  aria-label="Faire défiler vers la gauche"
                  onClick={() => railRef.current?.scrollBy({ left: -340, behavior: "smooth" })}
                >
                  <ChevronLeftIcon size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Faire défiler vers la droite"
                  onClick={() => railRef.current?.scrollBy({ left: 340, behavior: "smooth" })}
                >
                  <ChevronRightIcon size={20} />
                </button>
              </div>
            </div>

            <div className="category-tabs" role="tablist" aria-label="Filtrer les soins">
              {shopFilterCategories.map((category) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  key={category}
                  className={activeCategory === category ? "category-tab active" : "category-tab"}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="product-rail" ref={railRef}>
              {visibleProducts.map((product) => (
                <div className="rail-item" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <BeautyWheel />

        <section className="story-banner-band">
          <img
            src="https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1800&q=88"
            alt="La maison GREI à Yaoundé"
            loading="lazy"
          />
          <div className="story-banner-shade" />
          <div className="section-container story-banner-copy">
            <h2>Une maison de soin imaginée à Yaoundé, attentive à chaque peau.</h2>
            <p>
              Moins d’artifices, davantage d’écoute et des formules respectueuses de votre équilibre naturel.
            </p>
            <Link href="/histoire" className="btn-light">
              Découvrir l’histoire de GREI
            </Link>
          </div>
        </section>

        <section className="journal-band" id="journal-accueil">
          <div className="section-container">
            <div className="section-header-row">
              <div>
                <h2>Le journal de la maison GREI.</h2>
                <p className="section-lead">
                  Des lectures claires pour mieux comprendre le comportement de votre peau et de vos cheveux.
                </p>
              </div>
              <Link href="/journal" className="btn-outline">
                Lire tous les articles
              </Link>
            </div>

            <div className="journal-preview-grid">
              <Link href="/journal#note-temps" className="journal-preview-item">
                <div className="journal-preview-media">
                  <img
                    src="https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=88"
                    alt="Prendre le temps d’observer sa peau"
                    loading="lazy"
                  />
                </div>
                <span className="journal-topic">Soin quotidien</span>
                <h3>Prendre le temps d’observer sa peau avant d’agir.</h3>
                <p>
                  Pourquoi introduire un seul soin à la fois permet d’identifier ce qui apaise durablement votre épiderme.
                </p>
              </Link>

              <Link href="/journal#note-ecoute" className="journal-preview-item">
                <div className="journal-preview-media">
                  <img
                    src="https://images.unsplash.com/photo-1765607476255-1299b03d3c4f?q=80&w=1364&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                    alt="Repérer les différents types de peau"
                    loading="lazy"
                  />
                </div>
                <span className="journal-topic">Types de peau</span>
                <h3>Reconnaître les besoins d’une peau sèche, grasse ou mixte.</h3>
                <p>
                  Quelques repères pour mieux comprendre le sébum, les tiraillements et la sensibilité.
                </p>
              </Link>
            </div>
          </div>
        </section>

        <section className="newsletter-help-band">
          <div className="section-container newsletter-help-split">
            <div className="newsletter-block">
              <h2>Recevoir nos nouvelles éditoriales.</h2>
              <p>
                Les lancements de la maison GREI et nos nouveaux guides de soin, envoyés avec mesure.
              </p>

              {newsletterSaved ? (
                <p className="newsletter-confirmation">
                  Merci, votre adresse email a bien été enregistrée pour nos prochaines lettres.
                </p>
              ) : (
                <form className="newsletter-form" onSubmit={handleNewsletter}>
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Votre adresse email"
                    aria-label="Votre adresse email"
                  />
                  <button type="submit" className="btn-primary">
                    S’inscrire
                  </button>
                </form>
              )}
            </div>

            <div className="faq-quick-block">
              <h2>Une question avant de choisir vos soins ?</h2>
              <div className="faq-quick-links">
                <button type="button" onClick={() => setAssistantOpen(true)}>
                  <span>Comment composer ma routine avec l’assistant ?</span>
                  <ChevronRightIcon size={18} />
                </button>
                <Link href="/livraison">
                  <span>Comment fonctionne la livraison au Cameroun ?</span>
                  <ChevronRightIcon size={18} />
                </Link>
                <Link href="/faq">
                  <span>Consulter toutes les questions fréquentes</span>
                  <ChevronRightIcon size={18} />
                </Link>
                <Link href="/compte">
                  <span>Gérer mon profil peau et mes commandes</span>
                  <ChevronRightIcon size={18} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
