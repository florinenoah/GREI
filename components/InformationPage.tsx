"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { useStore } from "@/components/StoreProvider";

const journalArticles = [
  {
    id: "note-temps",
    category: "Soin quotidien",
    title: "Prendre le temps d’observer sa peau avant d’agir.",
    image:
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=88",
    alt: "Un moment de soin apaisé",
    body: "Multiplier les soins nouveaux en même temps rend difficile la compréhension de ce qui convient à votre peau. Introduire un nettoyant doux, une crème hydratante confortable puis une protection solaire quotidienne permet d’observer chaque réaction calmement, sans surcharger l’épiderme.",
  },
  {
    id: "note-ecoute",
    category: "Peau et carnation",
    title: "Distinguer la couleur de votre peau de ses besoins réels.",
    image:
      "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1200&q=88",
    alt: "Soin du visage respectueux de la peau",
    body: "Une peau très foncée peut souffrir de tiraillements et de déshydratation, tout comme une peau très claire peut produire un excès de sébum. Chez GREI, la carnation nous aide à parler de votre teint avec justesse, tandis que vos sensations guident le choix de vos soins.",
  },
  {
    id: "note-soleil",
    category: "Protection quotidienne",
    title: "Pourquoi la protection solaire concerne toutes les carnations.",
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=88",
    alt: "Protection solaire quotidienne GREI",
    body: "Si la mélanine offre une défense partielle, elle ne protège pas intégralement contre les marques persistantes après imperfections ni contre le vieillissement cutané lié aux rayons ultraviolets. Une texture confortable et transparente facilite ce geste chaque matin.",
  },
  {
    id: "note-cheveux",
    category: "Textures capillaires",
    title: "Adapter le dosage à la porosité et à la densité des cheveux.",
    image:
      "https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?auto=format&fit=crop&w=1200&q=88",
    alt: "Soin hydratant pour cheveux bouclés et crépus",
    body: "Les cheveux ondulés, bouclés, frisés ou crépus n’absorbent pas l’hydratation de la même façon. Travailler par petites sections sur cheveux légèrement humidifiés, puis sceller avec quelques gouttes d’huile végétale selon la finesse de la fibre, préserve la souplesse sans alourdir.",
  },
];

const faqItems = [
  {
    question: "Comment choisir une routine adaptée si j’hésite entre plusieurs types de peau ?",
    answer:
      "Observez vos sensations deux heures après avoir nettoyé votre visage sans appliquer de crème : si votre peau tiraille, elle manque souvent de lipides ou d’eau ; si elle brille sur le front et le nez mais reste confortable sur les joues, elle est probablement mixte. Vous pouvez également enregistrer votre profil dans votre espace compte ou interroger notre assistant.",
  },
  {
    question: "Pourquoi GREI distingue-t-elle la carnation du type de peau ?",
    answer:
      "Parce que la couleur de peau ne détermine ni la sensibilité, ni la production de sébum, ni la déshydratation. Dissocier ces deux repères permet d’éviter les généralisations et de sélectionner des textures adaptées à ce que vous ressentez au quotidien.",
  },
  {
    question: "Comment se déroule la commande et le paiement ?",
    answer:
      "Les tarifs sont affichés en FCFA. Lorsque vous validez votre panier, un récapitulatif structuré est préparé pour WhatsApp et enregistré dans votre historique de compte. Aucun paiement bancaire n’est collecté sur le site : notre équipe confirme la disponibilité et les modalités de livraison directement avec vous.",
  },
  {
    question: "Où livrez-vous et quels sont les délais habituels ?",
    answer:
      "GREI est basée à Yaoundé et organise les livraisons au Cameroun selon votre quartier ou votre ville (Yaoundé, Douala et principales villes). Les délais et frais exacts vous sont confirmés avant toute validation définitive sur WhatsApp.",
  },
  {
    question: "Où consulter la liste complète des ingrédients (INCI) ?",
    answer:
      "Les fiches actuelles présentent la gamme GREI en phase de préparation. Les listes INCI définitives et allégations officielles sont vérifiées sur les étiquettes finales avant mise en vente. N’hésitez pas à nous demander la fiche vérifiée d’un soin particulier.",
  },
];

const pages = {
  journal: {
    title: "Comprendre sa peau et ses cheveux à son rythme.",
    intro:
      "Des notes éditoriales rédigées avec clarté pour accompagner vos gestes quotidiens, sans promesses excessives ni jargon inutile.",
    bgClass: "info-hero-sage",
    points: [
      "Identifier les sensations de sa peau sans la réduire à sa carnation.",
      "Introduire un nouveau soin progressivement pour préserver l’équilibre cutané.",
      "Protéger chaque teint face aux marques post-imperfections.",
      "Adapter les soins capillaires à la texture et aux habitudes de coiffage.",
    ],
  },
  histoire: {
    title: "Une maison de soin attentive à chaque nuance.",
    intro:
      "Née à Yaoundé, GREI conçoit un espace de soin pensé pour la diversité des carnations, des peaux sensibles et des textures capillaires du quotidien.",
    bgClass: "info-hero-blush",
    points: [
      "Une approche qui distingue toujours la carnation des besoins physiologiques de la peau.",
      "Des formules pensées pour offrir du confort sans irriter ni décaper.",
      "Un accompagnement humain et direct avec notre équipe basée au Cameroun.",
      "Des soins capillaires respectueux des cheveux naturels, étirés ou tressés.",
    ],
  },
  livraison: {
    title: "Des commandes préparées avec vous, jusqu’à votre porte.",
    intro:
      "Chez GREI, chaque commande est vérifiée par notre équipe sur WhatsApp afin de confirmer les disponibilités, le montant exact en FCFA et le créneau de livraison.",
    bgClass: "info-hero-ivory",
    points: [
      "Tous les prix affichés sur la boutique sont exprimés en francs CFA.",
      "Aucune donnée bancaire n’est saisie ni conservée sur notre site web.",
      "Votre espace compte conserve l’historique de vos commandes préparées pour faciliter un renouvellement.",
      "Les frais et délais de livraison sont confirmés selon votre ville et votre quartier avant expédition.",
    ],
  },
  faq: {
    title: "Vos questions sur nos soins et votre routine.",
    intro:
      "Retrouvez les réponses essentielles sur nos choix de formulation, l’utilisation des soins au quotidien et le fonctionnement de vos commandes.",
    bgClass: "info-hero-sage",
    points: [
      "Les listes INCI définitives sont vérifiées sur l’emballage final avant commercialisation.",
      "En cas de réaction cutanée persistante, cessez l’application et consultez un professionnel de santé.",
      "Les commandes sont finalisées directement avec l’équipe GREI via WhatsApp.",
      "Votre profil peau et cheveux peut être enregistré dans votre espace compte.",
    ],
  },
} as const;

export default function InformationPage({ slug }: { slug: keyof typeof pages }) {
  const { setAssistantOpen } = useStore();
  const page = pages[slug];

  return (
    <div className="page-shell">
      <SiteHeader />

      <main id="top" className="info-page">
        <section className={`info-hero-band ${page.bgClass}`}>
          <div className="section-container info-hero-inner">
            <h1>{page.title}</h1>
            <p>{page.intro}</p>
          </div>
        </section>

        {slug === "journal" && (
          <section className="journal-full-band">
            <div className="section-container">
              <div className="journal-full-grid">
                {journalArticles.map((article) => (
                  <article key={article.id} id={article.id} className="journal-full-article">
                    <div className="journal-full-media">
                      <img src={article.image} alt={article.alt} loading="lazy" />
                    </div>
                    <div className="journal-full-copy">
                      <span className="journal-topic">{article.category}</span>
                      <h3>{article.title}</h3>
                      <p>{article.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {slug === "faq" && (
          <section className="faq-full-band">
            <div className="section-container faq-narrow">
              <h2>Questions fréquentes sur les soins GREI</h2>
              <div className="detail-accordions">
                {faqItems.map((item, idx) => (
                  <details key={item.question} open={idx === 0}>
                    <summary>{item.question}</summary>
                    <div className="accordion-body">
                      <p>{item.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="info-points-band">
          <div className="section-container info-points-inner">
            <h2>Repères essentiels de la maison GREI</h2>
            <ul className="info-points-list">
              {page.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>

            <div className="info-actions-row">
              <Link className="btn-primary" href="/boutique">
                Explorer la boutique
              </Link>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setAssistantOpen(true)}
              >
                Poser une question à l’assistant
              </button>
              <Link className="btn-outline" href="/compte">
                Accéder à mon espace compte
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
