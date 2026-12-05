"use client";

import { useStore } from "@/components/StoreProvider";
import { ChevronRightIcon } from "@/components/Icons";

export const skinTones = [
  {
    name: "Très claire",
    tone: "#f4dfcf",
    description: "Teint clair aux sous-tons rosés ou dorés.",
    prompt: "Ma peau est très claire. Aidez-moi à choisir une routine adaptée à mes besoins.",
  },
  {
    name: "Claire",
    tone: "#ddb694",
    description: "Teint lumineux, parfois sujet aux rougeurs.",
    prompt: "Ma peau est claire. Aidez-moi à choisir une routine adaptée à mes besoins.",
  },
  {
    name: "Medium",
    tone: "#b97c57",
    description: "Teint intermédiaire chaud ou neutre.",
    prompt: "Ma peau est medium. Aidez-moi à choisir une routine adaptée à mes besoins.",
  },
  {
    name: "Mate",
    tone: "#875037",
    description: "Teint hâlé ou doré, riche en nuances.",
    prompt: "Ma peau est mate. Aidez-moi à choisir une routine adaptée à mes besoins.",
  },
  {
    name: "Foncée",
    tone: "#593323",
    description: "Peau riche en mélanine aux nuances profondes.",
    prompt: "Ma peau est foncée. Aidez-moi à choisir une routine adaptée à mes besoins.",
  },
  {
    name: "Très foncée",
    tone: "#2f1b16",
    description: "Peau ébène intense, lumineuse et expressive.",
    prompt: "Ma peau est très foncée. Aidez-moi à choisir une routine adaptée à mes besoins.",
  },
];

export const skinTypes = [
  {
    name: "Peau normale",
    short: "Normale",
    description: "Équilibrée au fil de la journée, sans excès de brillance ni tiraillement.",
  },
  {
    name: "Peau sèche",
    short: "Sèche",
    description: "Demande davantage de confort face aux tiraillements ou au manque de souplesse.",
  },
  {
    name: "Peau grasse",
    short: "Grasse",
    description: "Produit davantage de sébum, avec brillance et pores plus visibles.",
  },
  {
    name: "Peau mixte",
    short: "Mixte",
    description: "Zone médiane plus brillante, tandis que les joues restent confortables ou sèches.",
  },
  {
    name: "Peau sensible",
    short: "Sensible",
    description: "Réagit aisément par des rougeurs, picotements ou sensations d’échauffement.",
  },
];

export default function SkinGuideSection() {
  const { activeAccount, updateAccount, startSkinGuide } = useStore();

  function selectTone(toneName: string, prompt: string) {
    if (activeAccount) {
      updateAccount({ complexion: toneName });
    }
    startSkinGuide(prompt);
  }

  function selectSkinType(typeShort: string, fullLabel: string) {
    if (activeAccount) {
      updateAccount({ skinType: typeShort });
    }
    startSkinGuide(`J’ai une ${fullLabel.toLocaleLowerCase("fr-FR")}. Aidez-moi à composer une routine adaptée.`);
  }

  return (
    <div id="guide-peau">
      <section className="guide-band-dark" id="teintes" aria-labelledby="complexion-heading">
        <div className="section-container guide-split">
          <div className="guide-intro-dark">
            <h2 id="complexion-heading">Chaque carnation trouve sa juste attention.</h2>
            <p>
              La carnation aide à évoquer votre teint avec précision, mais elle ne détermine jamais les besoins profonds de votre peau. Sélectionnez votre teinte pour recevoir un accompagnement dédié.
            </p>
          </div>

          <div className="tone-grid" role="list" aria-label="Sélectionner votre carnation">
            {skinTones.map((item) => {
              const selected = activeAccount?.complexion === item.name;
              return (
                <button
                  type="button"
                  key={item.name}
                  className={selected ? "tone-row active" : "tone-row"}
                  onClick={() => selectTone(item.name, item.prompt)}
                >
                  <span
                    className="tone-swatch"
                    style={{ backgroundColor: item.tone }}
                    aria-hidden="true"
                  />
                  <span className="tone-copy">
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                  </span>
                  <ChevronRightIcon size={18} />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="guide-band-sage" id="types-de-peau" aria-labelledby="skin-type-heading">
        <div className="section-container">
          <div className="guide-head-row">
            <h2>Écouter ce que votre peau ressent chaque jour.</h2>
            <p>
              Normale, sèche, grasse, mixte ou sensible : la sensibilité peut également accompagner chacun de ces profils. Cliquez sur votre ressenti pour obtenir des repères adaptés.
            </p>
          </div>

          <div className="skin-type-table">
            {skinTypes.map((item) => {
              const selected = activeAccount?.skinType === item.short;
              return (
                <button
                  type="button"
                  key={item.name}
                  className={selected ? "skin-type-row active" : "skin-type-row"}
                  onClick={() => selectSkinType(item.short, item.name)}
                >
                  <div className="skin-type-text">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                  </div>
                  <span className="skin-type-action">
                    <span>Demander conseil</span>
                    <ChevronRightIcon size={18} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
