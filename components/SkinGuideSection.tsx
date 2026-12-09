"use client";

import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { ChevronRightIcon } from "@/components/Icons";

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
  const [selectedType, setSelectedType] = useState("");
  const [saveError, setSaveError] = useState("");
  const selectedSkinType = skinTypes.find(
    (type) => type.short === (selectedType || activeAccount?.skinType)
  );

  async function selectSkinType(typeShort: string) {
    setSelectedType(typeShort);
    if (activeAccount) {
      try {
        await updateAccount({ skinType: typeShort });
        setSaveError("");
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : "Le type de peau n’a pas pu être enregistré.");
      }
    }
  }

  return (
    <section className="guide-band-sage" id="guide-peau" aria-labelledby="skin-type-heading">
      <div className="section-container">
        <div className="guide-head-row">
          <div>
            <span className="section-eyebrow">Quiz peau</span>
            <h2 id="skin-type-heading">Comment se comporte votre peau au quotidien ?</h2>
          </div>
          <p>
            Choisissez la description qui vous ressemble le plus pour découvrir votre type de peau et recevoir des conseils adaptés.
          </p>
        </div>

        <div className="skin-type-table" role="group" aria-label="Choisir le comportement de sa peau">
          {skinTypes.map((item) => {
            const selected = (selectedType || activeAccount?.skinType) === item.short;
            return (
              <button
                type="button"
                key={item.name}
                className={selected ? "skin-type-row active" : "skin-type-row"}
                aria-pressed={selected}
                onClick={() => selectSkinType(item.short)}
              >
                <div className="skin-type-text">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  {saveError && <p className="form-error" role="alert">{saveError}</p>}
                </div>
                <span className="skin-type-action">
                  <span>{selected ? "Sélectionné" : "Choisir"}</span>
                  <ChevronRightIcon size={18} />
                </span>
              </button>
            );
          })}
        </div>

        {selectedSkinType && (
          <div className="skin-quiz-result" role="status">
            <div>
              <strong>Votre profil : {selectedSkinType.name.toLocaleLowerCase("fr-FR")}</strong>
              <p>{selectedSkinType.description} La sensibilité peut aussi accompagner un autre type de peau.</p>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                startSkinGuide(
                  `J’ai une peau ${selectedSkinType.short.toLocaleLowerCase("fr-FR")}. Aidez-moi à choisir une routine adaptée et douce.`
                )
              }
            >
              Voir ma routine adaptée
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
