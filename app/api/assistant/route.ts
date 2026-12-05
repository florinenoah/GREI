import { NextResponse } from "next/server";
import { products } from "@/lib/catalog";

type ChatMessage = { role: "user" | "assistant"; content: string };

function localReply(question: string) {
  const text = question.toLocaleLowerCase("fr");
  const asksSkin = /(peau|tache|bouton|acné|acne|gras|sèche|seche|mixte|sensible|irrit|eczéma|eczema|cicatrice|teint|carnation|foncée|foncee|claire|métiss|metiss)/.test(text);
  const asksHair = /(cheveu|cheveux|boucl|crépu|frisé|tress|cuir chevelu|porosité)/.test(text);
  if (/(urgence|respir|gonfl|œdème|oedeme|allergie sévère)/.test(text)) {
    return "Si vous avez un gonflement important, une difficulté à respirer ou une réaction sévère, arrêtez le produit et demandez immédiatement une aide médicale urgente.";
  }
  if (asksSkin && asksHair) {
    return "Pour les marques après boutons : évitez de gratter ou de frotter, gardez une routine douce et protégez la peau du soleil ; les marques peuvent être plus visibles ou persister plus longtemps sur les peaux riches en mélanine. Je ne peux pas diagnostiquer la cause ni promettre de les traiter. Pour vos cheveux crépus, les gestes dépendent aussi de leur porosité, de leur état et de votre coiffure : manipulez-les doucement et évitez une tension douloureuse. Qu’est-ce qui vous préoccupe le plus en premier — les marques, de nouveaux boutons ou la casse des cheveux ?";
  }
  if (/(ingrédient|composition|inci|formule|composant)/.test(text)) {
    return "Les formules et listes INCI officielles des produits GREI ne sont pas encore renseignées. Je préfère ne pas inventer d’ingrédients : demandez-nous la fiche vérifiée du produit avant achat.";
  }
  if (asksHair) {
    return "Pour orienter un conseil capillaire, dites-moi votre texture (ondulée, bouclée, frisée, crépue ou lisse), votre priorité (hydratation, casse, définition, cuir chevelu) et si vos cheveux sont naturels, colorés ou en coiffure protectrice. Nos fiches capillaires sont encore indicatives : la formule doit être confirmée par GREI.";
  }
  if (asksSkin) {
    const complexion = /(très claire|tres claire)/.test(text) ? "très claire" : /\bclaire\b/.test(text) ? "claire" : /\bmedium\b/.test(text) ? "medium" : /\bmate\b/.test(text) ? "mate" : /(très foncée|tres foncee)/.test(text) ? "très foncée" : /(foncée|foncee|riche en mélanine|riche en melanine)/.test(text) ? "foncée" : null;
    const skinType = /(normale|équilibrée|equilibree)/.test(text) ? "normale" : /(sèche|seche|tirail|deshydrat|déshydrat)/.test(text) ? "sèche" : /(grasse|gras|brill|sébum|sebum)/.test(text) ? "grasse" : /(mixte|zone t)/.test(text) ? "mixte" : /(sensible|irrit|rouge|picot|brûl|brul)/.test(text) ? "sensible" : null;
    if (complexion && !skinType) {
      return `Merci. Une peau ${complexion} peut être normale, sèche, grasse, mixte ou sensible : la carnation et le type de peau sont deux repères différents. Laquelle de ces descriptions correspond le mieux à vos sensations aujourd’hui ?`;
    }
    if (skinType && !complexion) {
      return `Merci. Une peau ${skinType} existe dans toutes les carnations — très claire, claire, medium, mate, foncée ou très foncée. Si vous le souhaitez, dites-moi aussi votre teinte et depuis quand ce besoin est présent ; je vous orienterai sans présumer de votre peau.`;
    }
    const guidance = /(tache|marque|bouton|acné|acne|cicatrice)/.test(text)
      ? "Pour des marques après boutons, évitez de gratter et de frotter ; privilégiez une routine mesurée et une protection solaire le jour. Les marques peuvent persister davantage sur les peaux riches en mélanine. Évitez les produits dépigmentants non contrôlés."
      : /(sèche|seche|tirail|deshydrat|déshydrat)/.test(text)
        ? "En cas de tiraillement, essayez de ne pas multiplier les lavages ou exfoliations et choisissez des gestes doux. Une sensation sèche peut arriver sur toutes les carnations."
        : /(gras|brill|huile|point noir)/.test(text)
          ? "Une peau brillante peut tout de même être déshydratée. Évitez de la décaper ou de multiplier les lavages ; observez les zones concernées et la réaction aux soins."
          : /(sensible|irrit|rouge|brûl|brul)/.test(text)
            ? "Si un soin pique ou irrite, arrêtez-le et rincez doucement. Reprenez une routine épurée ; évitez d’introduire plusieurs nouveaux produits à la fois."
            : "Le type de peau se comprend surtout par ses sensations et son comportement, pas par sa couleur. Une peau riche en mélanine peut être sèche, grasse, mixte ou sensible.";
    return `${guidance} Dites-moi depuis quand vous observez cela, les zones concernées et les produits déjà utilisés. Je donne des repères généraux, pas un diagnostic ni un traitement. Si le problème est douloureux, important ou persistant, consultez un professionnel de santé.`;
  }
  if (/(livraison|livrer|cameroun|commande|prix|payer|paiement)/.test(text)) {
    return "Les prix sont affichés en FCFA sur les fiches. GREI prend les commandes via WhatsApp et confirme avec vous le total et la livraison au Cameroun. Aucun paiement en ligne n’est collecté sur le site.";
  }
  if (/(produit|crème|creme|sérum|serum|nettoyant|spf|solaire|masque)/.test(text)) {
    const matches = products.filter((product) => text.includes(product.name.toLocaleLowerCase("fr")) || text.includes(product.category.toLocaleLowerCase("fr")));
    if (matches.length) return matches.map((product) => `${product.name} — ${product.detail}, ${product.price.toLocaleString("fr-FR")} FCFA.\nPour qui : ${product.audience}\nUtilisation proposée : ${product.howTo}\nLa composition et les bénéfices de formule restent à confirmer par GREI.`).join("\n\n");
    return "Je peux chercher un produit par nom ou par besoin. Les formules GREI affichées sont encore des maquettes et leurs compositions doivent être vérifiées. Quel est votre besoin et votre type de peau ou de cheveux ?";
  }
  return "Je peux vous aider à préciser votre besoin peau ou cheveux, comparer les catégories, comprendre les fiches GREI ou vous orienter vers notre équipe. Dites-moi ce que vous cherchez, votre type de peau/cheveux et les produits que vous utilisez déjà. Je ne pose pas de diagnostic médical.";
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Le message est illisible. Réessayez." }, { status: 400 });
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("messages" in payload) ||
    !Array.isArray(payload.messages)
  ) {
    return NextResponse.json({ error: "Format de conversation invalide." }, { status: 400 });
  }

  const messages = payload.messages as unknown[];
  if (
    messages.length === 0 ||
    messages.length > 20 ||
    messages.some((message) =>
      typeof message !== "object" ||
      message === null ||
      !("role" in message) ||
      !("content" in message) ||
      !["user", "assistant"].includes(String(message.role)) ||
      typeof message.content !== "string" ||
      message.content.length > 1500
    )
  ) {
    return NextResponse.json({ error: "Conversation trop longue ou invalide." }, { status: 400 });
  }

  const conversation = messages as ChatMessage[];
  const lastQuestion = [...conversation].reverse().find((message) => message.role === "user")?.content;
  if (!lastQuestion) return NextResponse.json({ error: "Écrivez votre question pour commencer." }, { status: 400 });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ reply: localReply(lastQuestion), mode: "guide" });

  const productFacts = products.map(({ name, category, detail, price, audience, ingredients, benefits, howTo, skinNotes }) =>
    ({ name, category, detail, price, audience, ingredients, benefits, howTo, skinNotes }));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.35,
        messages: [
          {
            role: "system",
            content: `Tu es l'assistant de la boutique GREI au Cameroun. Réponds dans la langue du client, avec empathie, en comprenant son besoin puis en posant une seule question utile si des précisions manquent. Distingue toujours la carnation du type de peau : les carnations proposées par GREI sont très claire, claire, medium, mate, foncée et très foncée ; les types de peau sont normale, sèche, grasse, mixte et sensible. Une carnation ne permet jamais de déduire un type de peau ni un besoin. Si la personne donne seulement sa carnation, demande son type de peau ou ses sensations ; si elle donne seulement son type de peau, elle peut préciser sa carnation si elle le souhaite, sans obligation. Inclusivement, les cheveux ondulés, bouclés, frisés, crépus, lisses, naturels ou en coiffure protectrice sont les bienvenus. Aide à trier besoins et produits, explique uniquement les informations présentes dans le catalogue et rappelle que les formules de cette maquette doivent être confirmées : ne présente pas les ingrédients ou bénéfices provisoires comme des faits certifiés. Tu ne diagnostiques pas, ne prescris pas et ne promets pas de traiter acné, eczéma, infection, alopécie ou autre affection. Pour douleur, réaction grave, difficulté à respirer ou symptômes persistants, conseille un professionnel/une aide médicale urgente. Ne conseille jamais éclaircissement de peau, stéroïdes ou dépigmentants dangereux. Pour les commandes, les prix sont en FCFA, sans paiement en ligne, et l'équipe confirme par WhatsApp. Réponds avec concision et sans inventer prix, stock, livraison précise, composition, certifications ou résultats. Catalogue GREI: ${JSON.stringify(productFacts)}`,
          },
          ...conversation,
        ],
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: "L’assistant ne répond pas pour le moment. Réessayez ou contactez GREI sur WhatsApp." }, { status: 502 });
    }

    const data: unknown = await response.json();
    if (
      typeof data !== "object" || data === null || !("choices" in data) ||
      !Array.isArray(data.choices) ||
      typeof data.choices[0] !== "object" || data.choices[0] === null ||
      !("message" in data.choices[0]) ||
      typeof data.choices[0].message !== "object" || data.choices[0].message === null ||
      !("content" in data.choices[0].message) ||
      typeof data.choices[0].message.content !== "string"
    ) {
      return NextResponse.json({ error: "Réponse assistant invalide. Réessayez." }, { status: 502 });
    }

    return NextResponse.json({ reply: data.choices[0].message.content, mode: "ai" });
  } catch (error) {
    console.error("GREI assistant request failed", error);
    return NextResponse.json({ error: "Connexion momentanément indisponible. Réessayez ou contactez GREI sur WhatsApp." }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
