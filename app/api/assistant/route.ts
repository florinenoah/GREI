import { NextResponse } from "next/server";
import { products } from "@/lib/catalog";

type ChatMessage = { role: "user" | "assistant"; content: string };
const MAX_REQUEST_BYTES = 32 * 1024;

async function readRequestBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_REQUEST_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function localReply(question: string) {
  const text = question.toLocaleLowerCase("fr");
  const asksSkin = /(peau|tache|bouton|acné|acne|gras|sèche|seche|mixte|sensible|irrit|eczéma|eczema|cicatrice|sébum|sebum|tirail)/.test(text);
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
    const guidance = /(tache|marque|bouton|acné|acne|cicatrice)/.test(text)
      ? "Pour des marques après boutons, évitez de gratter et de frotter ; privilégiez une routine mesurée et une protection solaire le jour. Évitez les produits dépigmentants non contrôlés."
      : /(sèche|seche|tirail|deshydrat|déshydrat)/.test(text)
        ? "En cas de tiraillement, essayez de ne pas multiplier les lavages ou exfoliations et choisissez des gestes doux."
        : /(gras|brill|huile|point noir)/.test(text)
          ? "Une peau brillante peut tout de même être déshydratée. Évitez de la décaper ou de multiplier les lavages ; observez les zones concernées et la réaction aux soins."
          : /(sensible|irrit|rouge|brûl|brul)/.test(text)
            ? "Si un soin pique ou irrite, arrêtez-le et rincez doucement. Reprenez une routine épurée ; évitez d’introduire plusieurs nouveaux produits à la fois."
            : "Observez les sensations et le comportement de votre peau au fil de la journée pour mieux comprendre ses besoins.";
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
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "La conversation est trop volumineuse." }, { status: 413 });
  }

  let payload: unknown;
  try {
    const rawBody = await readRequestBody(request);
    if (rawBody === null) {
      return NextResponse.json({ error: "La conversation est trop volumineuse." }, { status: 413 });
    }
    payload = JSON.parse(rawBody) as unknown;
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
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.35,
        max_tokens: 500,
        messages: [
          {
            role: "system",
            content: `Tu es l'assistant de la boutique GREI au Cameroun. Réponds dans la langue du client, avec empathie, en comprenant son besoin puis en posant une seule question utile si des précisions manquent. Oriente les conseils selon les sensations et le comportement de la peau : les types de peau évoqués sont normale, sèche, grasse, mixte et sensible. Inclusivement, les cheveux ondulés, bouclés, frisés, crépus, lisses, naturels ou en coiffure protectrice sont les bienvenus. Aide à trier besoins et produits, explique uniquement les informations présentes dans le catalogue et rappelle que les formules de cette maquette doivent être confirmées : ne présente pas les ingrédients ou bénéfices provisoires comme des faits certifiés. Tu ne diagnostiques pas, ne prescris pas et ne promets pas de traiter acné, eczéma, infection, alopécie ou autre affection. Pour douleur, réaction grave, difficulté à respirer ou symptômes persistants, conseille un professionnel/une aide médicale urgente. Ne conseille jamais éclaircissement de peau, stéroïdes ou dépigmentants dangereux. Pour les commandes, les prix sont en FCFA, sans paiement en ligne, et l'équipe confirme par WhatsApp. Réponds avec concision et sans inventer prix, stock, livraison précise, composition, certifications ou résultats. Catalogue GREI: ${JSON.stringify(productFacts)}`,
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
