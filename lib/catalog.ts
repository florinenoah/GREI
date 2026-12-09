export type Product = {
  id: number;
  slug: string;
  name: string;
  detail: string;
  volume: string;
  price: number;
  image: string;
  category: string;
  brand: string;
  availability: "À confirmer" | "Disponible" | "Indisponible";
  skinTypes: string[];
  concerns: string[];
  activeIngredients: string[];
  function: string;
  precautions: string;
  highlight?: string;
  audience: string;
  ingredients: string[];
  benefits: string[];
  howTo: string;
  skinNotes: string;
  suitableFor: string[];
};

const inciPending = ["Liste INCI officielle à fournir et à vérifier avant toute vente."];
const activeIngredientsPending = ["Actifs principaux à confirmer par GREI avant commercialisation."];
const benefitsPending = ["Bénéfices à confirmer à partir de la formule finale et des tests du produit."];

export const products: Product[] = [
  {
    id: 1, slug: "creme-nuage", name: "Crème nuage", detail: "Hydratation profonde, 50 ml", volume: "50 ml", price: 14500, category: "Hydratants", brand: "GREI", availability: "À confirmer", skinTypes: ["Normale", "Sèche", "Sensible", "Mixte"], concerns: ["Tiraillements", "Déshydratation", "Sensibilité"], activeIngredients: activeIngredientsPending, function: "Hydrater et apporter du confort après le nettoyage.", precautions: "Appliquer sur peau propre. Arrêter en cas d’irritation persistante.", highlight: "Soin phare",
    image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=1100&q=88",
    audience: "Pensée pour les peaux normales à sèches, déshydratées ou sensibilisées. Choisissez-la selon le confort et les besoins ressentis.",
    ingredients: inciPending,
    benefits: benefitsPending,
    howTo: "Après le nettoyage et le sérum, appliquez une noisette sur le visage et le cou. Le matin, terminez par une protection solaire.",
    skinNotes: "La déshydratation et la sensibilité peuvent accompagner différents types de peau.",
    suitableFor: ["Normale", "Sèche", "Sensible", "Mixte"]
  },
  {
    id: 2, slug: "nettoyant-doux", name: "Nettoyant doux", detail: "Nettoie sans décaper, 150 ml", volume: "150 ml", price: 11000, category: "Nettoyants", brand: "GREI", availability: "À confirmer", skinTypes: ["Normale", "Sèche", "Grasse", "Mixte", "Sensible"], concerns: ["Nettoyage quotidien", "Sensibilité"], activeIngredients: activeIngredientsPending, function: "Nettoyer le visage sans multiplier les lavages agressifs.", precautions: "Éviter le contact avec les yeux. Rincer à l’eau tiède.",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1100&q=88",
    audience: "Pour tous les types de peau, y compris les peaux sèches, mixtes, grasses et sensibles. Convient aux personnes qui recherchent un nettoyage quotidien non agressif.",
    ingredients: inciPending,
    benefits: benefitsPending,
    howTo: "Humidifiez le visage, faites mousser une petite quantité dans les mains, massez doucement puis rincez à l’eau tiède. Évitez les yeux.",
    skinNotes: "Pour une peau réactive, commencez une fois par jour et arrêtez en cas d’irritation persistante.",
    suitableFor: ["Normale", "Sèche", "Grasse", "Mixte", "Sensible"]
  },
  {
    id: 3, slug: "serum-eclat", name: "Sérum éclat", detail: "Éclat naturel chaque jour, 30 ml", volume: "30 ml", price: 18000, category: "Sérums", brand: "GREI", availability: "À confirmer", skinTypes: ["Normale", "Sèche", "Mixte", "Grasse"], concerns: ["Manque d’éclat", "Déshydratation"], activeIngredients: activeIngredientsPending, function: "Accompagner une routine d’éclat progressive.", precautions: "Commencer un jour sur deux. Le matin, terminer par une protection solaire.", highlight: "Nouvelle formule",
    image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1100&q=88",
    audience: "Pour les peaux ternes ou déshydratées qui souhaitent une routine d’éclat progressive. Introduisez toujours un nouveau soin progressivement.",
    ingredients: inciPending,
    benefits: benefitsPending,
    howTo: "Appliquez 2 à 3 gouttes sur peau propre, avant votre crème. Commencez un jour sur deux. Le matin, utilisez une protection solaire.",
    skinNotes: "Évitez les promesses d’éclaircissement et les actifs irritants. En cas de marques persistantes, demandez conseil à un professionnel de santé.",
    suitableFor: ["Normale", "Sèche", "Mixte", "Grasse"]
  },
  {
    id: 4, slug: "bouclier-spf-50", name: "Bouclier SPF 50", detail: "Protection quotidienne, 50 ml", volume: "50 ml", price: 16500, category: "Protection", brand: "GREI", availability: "À confirmer", skinTypes: ["Normale", "Sèche", "Grasse", "Mixte", "Sensible"], concerns: ["Protection solaire"], activeIngredients: activeIngredientsPending, function: "Protéger la peau des rayons UV dans la routine du matin.", precautions: "Appliquer généreusement avant l’exposition et renouveler selon les indications du contenant.",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1100&q=88",
    audience: "Pour tous les types de peau. La formule est sélectionnée pour un fini sans voile blanc visible ; le rendu peut varier selon la peau et la quantité appliquée.",
    ingredients: inciPending,
    benefits: benefitsPending,
    howTo: "Le matin, appliquez généreusement en dernière étape de la routine, avant l’exposition. Renouvelez régulièrement, notamment après baignade, transpiration ou essuyage.",
    skinNotes: "La protection solaire ne remplace pas l’ombre, les vêtements protecteurs ou les conseils d’un professionnel.",
    suitableFor: ["Normale", "Sèche", "Grasse", "Mixte", "Sensible"]
  },
  {
    id: 6, slug: "masque-minute", name: "Masque minute", detail: "Confort instantané, 75 ml", volume: "75 ml", price: 12500, category: "Masques", brand: "GREI", availability: "À confirmer", skinTypes: ["Normale", "Sèche", "Sensible"], concerns: ["Manque de confort", "Sécheresse"], activeIngredients: activeIngredientsPending, function: "Offrir un moment de confort dans la routine.", precautions: "Faire un test localisé si la peau est sensible. Ne pas appliquer sur peau lésée.",
    image: "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=1100&q=88",
    audience: "Pour les peaux qui recherchent un moment de confort. Si votre peau est très sensible ou réactive, faites un test localisé avant la première application.",
    ingredients: inciPending,
    benefits: benefitsPending,
    howTo: "Appliquez une couche fine sur peau propre, laissez poser selon les indications du contenant puis rincez doucement. N’appliquez pas sur une peau lésée.",
    skinNotes: "En cas de réaction, rincez et cessez l’utilisation. Demandez un avis médical si l’irritation persiste.",
    suitableFor: ["Normale", "Sèche", "Sensible"]
  },
  {
    id: 5, slug: "huile-apaisante", name: "Huile apaisante", detail: "Confort des longueurs, 50 ml", volume: "50 ml", price: 15000, category: "Cheveux", brand: "GREI", availability: "À confirmer", skinTypes: [], concerns: ["Longueurs sèches", "Finition capillaire"], activeIngredients: activeIngredientsPending, function: "Apporter une finition aux longueurs et aux pointes.", precautions: "Doser selon la finesse et la porosité des cheveux. Éviter les yeux.",
    image: "https://images.unsplash.com/photo-1671493235081-5842463637cd?auto=format&fit=crop&w=1100&q=88",
    audience: "Pour cheveux bouclés, frisés, crépus, ondulés ou lisses qui recherchent un soin de finition. La quantité s’adapte à la finesse et à la porosité des cheveux.",
    ingredients: inciPending,
    benefits: benefitsPending,
    howTo: "Chauffez 1 à 3 gouttes entre les paumes et appliquez sur les longueurs ou pointes. Pour le cuir chevelu, demandez conseil si vous êtes sujette aux irritations.",
    skinNotes: "Ne remplace pas un traitement du cuir chevelu. Testez d’abord sur une petite zone et évitez les yeux.",
    suitableFor: ["Ondulés", "Bouclés", "Frisés", "Crépus", "Lisses"]
  },
  {
    id: 7, slug: "lait-capillaire", name: "Lait capillaire souple", detail: "Hydratation des boucles, 250 ml", volume: "250 ml", price: 13500, category: "Cheveux", brand: "GREI", availability: "À confirmer", skinTypes: [], concerns: ["Hydratation des longueurs", "Sécheresse capillaire"], activeIngredients: activeIngredientsPending, function: "Apporter de la souplesse aux longueurs et aux boucles.", precautions: "Appliquer par petites quantités sur les longueurs humides.",
    image: "https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?auto=format&fit=crop&w=1100&q=88",
    audience: "Pour cheveux ondulés, bouclés, frisés et crépus, naturels ou en transition. Peut aussi convenir aux longueurs sèches d’autres textures.",
    ingredients: inciPending,
    benefits: benefitsPending,
    howTo: "Appliquez par sections sur cheveux humides ou légèrement brumisés. Dosez peu à peu selon la densité et la porosité. Scellez si besoin avec quelques gouttes d’huile.",
    skinNotes: "Les besoins capillaires varient avec la texture, la porosité, la densité et les habitudes. Évitez d’appliquer sur un cuir chevelu irrité.",
    suitableFor: ["Ondulés", "Bouclés", "Frisés", "Crépus"]
  },
  {
    id: 8, slug: "brume-cuir-chevelu", name: "Brume cuir chevelu", detail: "Fraîcheur légère, 100 ml", volume: "100 ml", price: 12000, category: "Cheveux", brand: "GREI", availability: "À confirmer", skinTypes: [], concerns: ["Confort du cuir chevelu"], activeIngredients: activeIngredientsPending, function: "Rafraîchir légèrement le cuir chevelu.", precautions: "Arrêter en cas de démangeaison ou d’irritation.",
    image: "https://images.unsplash.com/photo-1550572017-4b7a301b9d81?auto=format&fit=crop&w=1100&q=88",
    audience: "Pour les personnes qui portent leurs cheveux naturels, tressés ou en coiffure protectrice et souhaitent rafraîchir légèrement le cuir chevelu.",
    ingredients: inciPending,
    benefits: benefitsPending,
    howTo: "Vaporisez à distance sur le cuir chevelu, sans saturer les cheveux. Arrêtez en cas de démangeaison ou d’irritation.",
    skinNotes: "Ne traite pas les pellicules, l’eczéma ni la chute des cheveux. Consultez un professionnel de santé en cas de symptômes persistants.",
    suitableFor: ["Bouclés", "Frisés", "Crépus", "Ondulés", "Lisses"]
  }
];

export const formatPrice = (amount: number) => `${amount.toLocaleString("fr-FR")} FCFA`;
export const getProduct = (slug: string) => products.find((product) => product.slug === slug);
