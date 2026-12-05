"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatPrice, products } from "@/lib/catalog";
import { useStore } from "@/components/StoreProvider";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import ProductCard from "@/components/ProductCard";
import { skinTones, skinTypes } from "@/components/SkinGuideSection";
import {
  BagIcon,
  CheckIcon,
  DropletIcon,
  HeartIcon,
  LogOutIcon,
  PackageIcon,
  ShieldIcon,
  SlidersIcon,
  TrashIcon,
  UserIcon,
} from "@/components/Icons";

type AccountTab = "overview" | "profile" | "routine" | "wishlist" | "orders" | "settings";

const hairOptions = ["Ondulés", "Bouclés", "Frisés", "Crépus", "Lisses"];
const cameroonCities = ["Yaoundé", "Douala", "Bafoussam", "Kribi", "Garoua", "Limbé", "Autre ville"];

export default function AccountPage() {
  const {
    hydrated,
    account,
    activeAccount,
    signInOrRegister,
    signInExisting,
    updateAccount,
    signOut,
    deleteAccount,
    savedProducts,
    orders,
    reorderFromHistory,
    clearCart,
    cartCount,
    startSkinGuide,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AccountTab>("overview");
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [loginEmail, setLoginEmail] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  // Editable profile fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Yaoundé");
  const [address, setAddress] = useState("");
  const [complexion, setComplexion] = useState("");
  const [skinType, setSkinType] = useState("");
  const [hairTexture, setHairTexture] = useState("");
  const [notes, setNotes] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (activeAccount) {
      setFirstName(activeAccount.firstName);
      setLastName(activeAccount.lastName);
      setEmail(activeAccount.email);
      setPhone(activeAccount.phone);
      setCity(activeAccount.city || "Yaoundé");
      setAddress(activeAccount.address);
      setComplexion(activeAccount.complexion);
      setSkinType(activeAccount.skinType);
      setHairTexture(activeAccount.hairTexture);
      setNotes(activeAccount.notes);
    }
  }, [activeAccount]);

  const recommendedProducts = useMemo(() => {
    if (!activeAccount) return products.slice(0, 4);
    const matches = products.filter((p) => {
      const skinMatch = activeAccount.skinType && p.suitableFor.includes(activeAccount.skinType);
      const hairMatch = activeAccount.hairTexture && p.suitableFor.includes(activeAccount.hairTexture);
      return skinMatch || hairMatch;
    });
    return (matches.length > 0 ? matches : products).slice(0, 4);
  }, [activeAccount]);

  function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    signInOrRegister({
      firstName: String(form.get("firstName") || ""),
      lastName: String(form.get("lastName") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      city: String(form.get("city") || "Yaoundé"),
      complexion: String(form.get("complexion") || ""),
      skinType: String(form.get("skinType") || ""),
    });
    setAuthMessage("");
  }

  function handleLogin(event: FormEvent) {
    event.preventDefault();
    const ok = signInExisting(loginEmail);
    if (!ok) {
      setAuthMessage("Aucun profil enregistré avec cette adresse sur cet appareil. Créez votre espace ci-contre.");
    } else {
      setAuthMessage("");
    }
  }

  function handleProfileSave(event: FormEvent) {
    event.preventDefault();
    updateAccount({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      address: address.trim(),
    });
    setSavedNotice("Vos coordonnées ont été enregistrées.");
    window.setTimeout(() => setSavedNotice(""), 4000);
  }

  function handleRoutineSave(openAssistantAfter = false) {
    updateAccount({
      complexion,
      skinType,
      hairTexture,
      notes: notes.trim(),
    });
    setSavedNotice("Votre profil peau et cheveux a été mis à jour.");
    window.setTimeout(() => setSavedNotice(""), 4000);

    if (openAssistantAfter) {
      const parts = [
        complexion ? `carnation ${complexion.toLocaleLowerCase("fr-FR")}` : "",
        skinType ? `peau ${skinType.toLocaleLowerCase("fr-FR")}` : "",
        hairTexture ? `cheveux ${hairTexture.toLocaleLowerCase("fr-FR")}` : "",
        notes.trim() ? `précision : ${notes.trim()}` : "",
      ].filter(Boolean);
      const prompt = parts.length
        ? `Voici mon profil GREI (${parts.join(", ")}). Quelle routine quotidienne me conseillez-vous ?`
        : "Pouvez-vous m’aider à composer ma routine quotidienne GREI ?";
      startSkinGuide(prompt);
    }
  }

  const profileCompleteness = useMemo(() => {
    if (!activeAccount) return 0;
    const fields = [
      activeAccount.firstName,
      activeAccount.email,
      activeAccount.phone,
      activeAccount.city,
      activeAccount.complexion,
      activeAccount.skinType,
      activeAccount.hairTexture,
    ];
    const filled = fields.filter((f) => Boolean(f && f.trim())).length;
    return Math.round((filled / fields.length) * 100);
  }, [activeAccount]);

  return (
    <div className="page-shell">
      <SiteHeader />

      <main id="top" className="account-page">
        {!hydrated ? (
          <section className="account-loading-band">
            <div className="section-container">
              <h1>Votre espace GREI</h1>
              <p>Chargement de votre profil...</p>
            </div>
          </section>
        ) : !activeAccount ? (
          <>
            <section className="account-guest-hero">
              <div className="section-container">
                <h1>Votre espace personnel GREI.</h1>
                <p>
                  Retrouvez vos préférences de peau et de cheveux, enregistrez vos soins favoris et préparez vos commandes WhatsApp en quelques instants.
                </p>
              </div>
            </section>

            <section className="account-auth-band">
              <div className="section-container account-auth-grid">
                <div className="account-auth-panel">
                  <div className="auth-tabs">
                    <button
                      type="button"
                      className={authMode === "register" ? "auth-tab active" : "auth-tab"}
                      onClick={() => {
                        setAuthMode("register");
                        setAuthMessage("");
                      }}
                    >
                      Créer un compte
                    </button>
                    <button
                      type="button"
                      className={authMode === "login" ? "auth-tab active" : "auth-tab"}
                      onClick={() => {
                        setAuthMode("login");
                        setAuthMessage("");
                      }}
                    >
                      Se connecter
                    </button>
                  </div>

                  {authMode === "register" ? (
                    <form className="account-full-form" onSubmit={handleRegister}>
                      <div className="form-grid-two">
                        <label>
                          <span>Prénom</span>
                          <input name="firstName" required autoComplete="given-name" placeholder="Votre prénom" />
                        </label>
                        <label>
                          <span>Nom</span>
                          <input name="lastName" autoComplete="family-name" placeholder="Votre nom" />
                        </label>
                      </div>

                      <div className="form-grid-two">
                        <label>
                          <span>Adresse email</span>
                          <input name="email" type="email" required autoComplete="email" placeholder="vous@exemple.com" />
                        </label>
                        <label>
                          <span>Téléphone WhatsApp</span>
                          <input name="phone" type="tel" autoComplete="tel" placeholder="+237 6..." />
                        </label>
                      </div>

                      <div className="form-grid-two">
                        <label>
                          <span>Ville de livraison</span>
                          <select name="city" defaultValue="Yaoundé">
                            {cameroonCities.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          <span>Type de peau (optionnel)</span>
                          <select name="skinType" defaultValue="">
                            <option value="">À préciser plus tard</option>
                            {skinTypes.map((st) => (
                              <option key={st.short} value={st.short}>
                                {st.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <label>
                        <span>Carnation (optionnel)</span>
                        <select name="complexion" defaultValue="">
                          <option value="">À préciser plus tard</option>
                          {skinTones.map((tone) => (
                            <option key={tone.name} value={tone.name}>
                              {tone.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <button type="submit" className="btn-primary">
                        Ouvrir mon espace personnel
                      </button>
                    </form>
                  ) : (
                    <form className="account-full-form" onSubmit={handleLogin}>
                      <label>
                        <span>Adresse email</span>
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder={account?.email || "vous@exemple.com"}
                        />
                      </label>

                      {account && !account.signedIn && (
                        <div className="quick-resume-box">
                          <p>
                            Profil mémorisé sur cet appareil : <strong>{account.firstName}</strong> ({account.email})
                          </p>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => signInExisting(account.email)}
                          >
                            Reprendre la session de {account.firstName}
                          </button>
                        </div>
                      )}

                      {authMessage && <p className="form-error">{authMessage}</p>}

                      <button type="submit" className="btn-primary">
                        Me connecter à mon espace
                      </button>
                    </form>
                  )}
                </div>

                <div className="account-benefits-panel">
                  <h2>Ce que votre espace vous permet de faire</h2>
                  <ul className="account-benefits-list">
                    <li>
                      <DropletIcon size={20} />
                      <div>
                        <strong>Enregistrer votre profil peau et cheveux</strong>
                        <p>Conservez votre carnation, vos sensibilités et votre texture capillaire pour recevoir des suggestions ciblées.</p>
                      </div>
                    </li>
                    <li>
                      <HeartIcon size={20} />
                      <div>
                        <strong>Garder vos soins favoris sous la main</strong>
                        <p>Retrouvez à tout moment les produits que vous souhaitez comparer ou commander.</p>
                      </div>
                    </li>
                    <li>
                      <PackageIcon size={20} />
                      <div>
                        <strong>Retrouver vos commandes WhatsApp</strong>
                        <p>Chaque demande préparée depuis le panier reste archivée pour faciliter votre prochain renouvellement.</p>
                      </div>
                    </li>
                    <li>
                      <ShieldIcon size={20} />
                      <div>
                        <strong>Confidentialité respectée</strong>
                        <p>Vos données restent enregistrées localement sur votre navigateur, sans collecte bancaire.</p>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="account-hero-signed">
              <div className="section-container account-hero-row">
                <div>
                  <h1>Bonjour, {activeAccount.firstName}.</h1>
                  <p className="account-hero-sub">
                    {activeAccount.email} {activeAccount.city ? `— ${activeAccount.city}` : ""}
                  </p>
                </div>
                <div className="account-hero-actions">
                  <Link href="/boutique" className="btn-outline">
                    Parcourir la boutique
                  </Link>
                  <button type="button" className="btn-outline" onClick={signOut}>
                    <LogOutIcon size={18} />
                    <span>Se déconnecter</span>
                  </button>
                </div>
              </div>
            </section>

            <section className="account-nav-band">
              <div className="section-container">
                <div className="account-tabs" role="tablist" aria-label="Sections du compte">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "overview"}
                    className={activeTab === "overview" ? "account-tab active" : "account-tab"}
                    onClick={() => setActiveTab("overview")}
                  >
                    <UserIcon size={18} />
                    <span>Vue d’ensemble</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "profile"}
                    className={activeTab === "profile" ? "account-tab active" : "account-tab"}
                    onClick={() => setActiveTab("profile")}
                  >
                    <SlidersIcon size={18} />
                    <span>Coordonnées</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "routine"}
                    className={activeTab === "routine" ? "account-tab active" : "account-tab"}
                    onClick={() => setActiveTab("routine")}
                  >
                    <DropletIcon size={18} />
                    <span>Peau et cheveux</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "wishlist"}
                    className={activeTab === "wishlist" ? "account-tab active" : "account-tab"}
                    onClick={() => setActiveTab("wishlist")}
                  >
                    <HeartIcon size={18} />
                    <span>Favoris ({savedProducts.length})</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "orders"}
                    className={activeTab === "orders" ? "account-tab active" : "account-tab"}
                    onClick={() => setActiveTab("orders")}
                  >
                    <PackageIcon size={18} />
                    <span>Commandes ({orders.length})</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "settings"}
                    className={activeTab === "settings" ? "account-tab active" : "account-tab"}
                    onClick={() => setActiveTab("settings")}
                  >
                    <ShieldIcon size={18} />
                    <span>Paramètres</span>
                  </button>
                </div>
              </div>
            </section>

            <section className="account-content-band">
              <div className="section-container">
                {savedNotice && (
                  <div className="account-toast" role="status">
                    <CheckIcon size={18} />
                    <span>{savedNotice}</span>
                  </div>
                )}

                {activeTab === "overview" && (
                  <div className="account-overview">
                    <div className="account-stats-bar">
                      <div className="account-stat-item">
                        <span>Profil complété</span>
                        <strong>{profileCompleteness}%</strong>
                      </div>
                      <div className="account-stat-item">
                        <span>Carnation</span>
                        <strong>{activeAccount.complexion || "À définir"}</strong>
                      </div>
                      <div className="account-stat-item">
                        <span>Type de peau</span>
                        <strong>{activeAccount.skinType || "À définir"}</strong>
                      </div>
                      <div className="account-stat-item">
                        <span>Texture capillaire</span>
                        <strong>{activeAccount.hairTexture || "À définir"}</strong>
                      </div>
                    </div>

                    <div className="account-section-block">
                      <div className="section-header-row">
                        <div>
                          <h2>Soins suggérés pour votre profil</h2>
                          <p className="section-lead">
                            {activeAccount.skinType || activeAccount.hairTexture
                              ? "Sélection établie à partir de vos repères de peau et de cheveux."
                              : "Complétez votre profil peau et cheveux pour affiner ces suggestions."}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => setActiveTab("routine")}
                        >
                          Affiner mon profil
                        </button>
                      </div>

                      <div className="catalog-grid">
                        {recommendedProducts.map((product) => (
                          <ProductCard key={product.id} product={product} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "profile" && (
                  <div className="account-panel-narrow">
                    <h2>Vos coordonnées de livraison</h2>
                    <p className="section-lead">
                      Ces informations pré-remplissent automatiquement vos demandes de commande sur WhatsApp.
                    </p>

                    <form className="account-full-form" onSubmit={handleProfileSave}>
                      <div className="form-grid-two">
                        <label>
                          <span>Prénom</span>
                          <input
                            required
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                          />
                        </label>
                        <label>
                          <span>Nom</span>
                          <input
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Votre nom de famille"
                          />
                        </label>
                      </div>

                      <div className="form-grid-two">
                        <label>
                          <span>Adresse email</span>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </label>
                        <label>
                          <span>Téléphone WhatsApp</span>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+237 6..."
                          />
                        </label>
                      </div>

                      <div className="form-grid-two">
                        <label>
                          <span>Ville</span>
                          <select value={city} onChange={(e) => setCity(e.target.value)}>
                            {cameroonCities.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          <span>Quartier ou repère de livraison</span>
                          <input
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Ex. Bastos, Bonapriso..."
                          />
                        </label>
                      </div>

                      <button type="submit" className="btn-primary">
                        Enregistrer mes coordonnées
                      </button>
                    </form>
                  </div>
                )}

                {activeTab === "routine" && (
                  <div className="account-routine-editor">
                    <h2>Votre profil peau et cheveux</h2>
                    <p className="section-lead">
                      La carnation et le type de peau restent deux repères distincts pour des conseils justes et respectueux.
                    </p>

                    <div className="routine-group">
                      <h3>Votre carnation</h3>
                      <div className="tone-selector-grid">
                        {skinTones.map((tone) => (
                          <button
                            type="button"
                            key={tone.name}
                            className={complexion === tone.name ? "tone-select-btn active" : "tone-select-btn"}
                            onClick={() => setComplexion(tone.name)}
                          >
                            <span className="tone-swatch" style={{ backgroundColor: tone.tone }} aria-hidden="true" />
                            <span>{tone.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="routine-group">
                      <h3>Votre type de peau</h3>
                      <div className="option-selector-grid">
                        {skinTypes.map((st) => (
                          <button
                            type="button"
                            key={st.short}
                            className={skinType === st.short ? "option-select-btn active" : "option-select-btn"}
                            onClick={() => setSkinType(st.short)}
                          >
                            <strong>{st.name}</strong>
                            <span>{st.description}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="routine-group">
                      <h3>Votre texture de cheveux</h3>
                      <div className="option-selector-row">
                        {hairOptions.map((texture) => (
                          <button
                            type="button"
                            key={texture}
                            className={hairTexture === texture ? "texture-select-btn active" : "texture-select-btn"}
                            onClick={() => setHairTexture(texture)}
                          >
                            {texture}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="routine-group">
                      <label className="notes-label">
                        <h3>Précisions ou sensibilités particulières</h3>
                        <textarea
                          rows={4}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Exemples : tiraillements le matin, marques post-imperfections, coiffure protectrice actuelle..."
                        />
                      </label>
                    </div>

                    <div className="info-actions-row">
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => handleRoutineSave(false)}
                      >
                        Enregistrer mon profil
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => handleRoutineSave(true)}
                      >
                        Enregistrer et demander conseil à l’assistant
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "wishlist" && (
                  <div className="account-section-block">
                    <div className="section-header-row">
                      <div>
                        <h2>Vos soins enregistrés</h2>
                        <p className="section-lead">
                          {savedProducts.length > 0
                            ? "Ajoutez vos coups de cœur directement au panier lorsque vous êtes prête."
                            : "Vous n’avez encore enregistré aucun soin dans vos favoris."}
                        </p>
                      </div>
                      <Link href="/boutique" className="btn-outline">
                        Explorer la boutique
                      </Link>
                    </div>

                    {savedProducts.length > 0 && (
                      <div className="catalog-grid">
                        {savedProducts.map((product) => (
                          <ProductCard key={product.id} product={product} />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "orders" && (
                  <div className="account-panel-narrow">
                    <h2>Historique de vos commandes préparées</h2>
                    <p className="section-lead">
                      Retrouvez ici les sélections envoyées vers notre équipe WhatsApp pour un suivi ou un renouvellement rapide.
                    </p>

                    {orders.length === 0 ? (
                      <div className="empty-state-box">
                        <p>Aucune commande préparée pour le moment.</p>
                        <Link href="/boutique" className="btn-primary">
                          Découvrir nos essentiels
                        </Link>
                      </div>
                    ) : (
                      <div className="orders-list">
                        {orders.map((order) => (
                          <article key={order.id} className="order-row-card">
                            <div className="order-row-head">
                              <div>
                                <strong>Commande {order.id}</strong>
                                <span>
                                  {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                  })}{" "}
                                  — {order.city}
                                </span>
                              </div>
                              <strong className="order-total-amount">{formatPrice(order.total)}</strong>
                            </div>
                            <ul className="order-items-list">
                              {order.items.map((item) => (
                                <li key={`${order.id}-${item.productId}`}>
                                  <span>
                                    {item.name} (quantité : {item.quantity})
                                  </span>
                                  <span>{formatPrice(item.price * item.quantity)}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="order-row-actions">
                              <button
                                type="button"
                                className="btn-outline"
                                onClick={() => reorderFromHistory(order)}
                              >
                                <BagIcon size={16} />
                                <span>Recommander ces soins</span>
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "settings" && (
                  <div className="account-panel-narrow">
                    <h2>Paramètres du compte</h2>
                    <p className="section-lead">
                      Gérez votre session locale et les données enregistrées sur votre navigateur.
                    </p>

                    <div className="settings-list">
                      <div className="setting-row">
                        <div>
                          <strong>Session active</strong>
                          <p>Déconnectez-vous tout en conservant votre profil mémorisé sur cet appareil.</p>
                        </div>
                        <button type="button" className="btn-outline" onClick={signOut}>
                          <LogOutIcon size={18} />
                          <span>Se déconnecter</span>
                        </button>
                      </div>

                      {cartCount > 0 && (
                        <div className="setting-row">
                          <div>
                            <strong>Panier en cours</strong>
                            <p>Vous avez actuellement {cartCount} article(s) dans votre panier.</p>
                          </div>
                          <button type="button" className="btn-outline" onClick={clearCart}>
                            Vider le panier
                          </button>
                        </div>
                      )}

                      <div className="setting-row">
                        <div>
                          <strong>Supprimer mes données locales</strong>
                          <p>Efface définitivement votre profil, vos préférences et votre historique de commandes de cet appareil.</p>
                        </div>
                        {!confirmDelete ? (
                          <button
                            type="button"
                            className="btn-danger-outline"
                            onClick={() => setConfirmDelete(true)}
                          >
                            <TrashIcon size={18} />
                            <span>Supprimer mon compte</span>
                          </button>
                        ) : (
                          <div className="confirm-delete-group">
                            <button
                              type="button"
                              className="btn-danger"
                              onClick={() => {
                                deleteAccount();
                                setConfirmDelete(false);
                              }}
                            >
                              Confirmer la suppression
                            </button>
                            <button
                              type="button"
                              className="btn-outline"
                              onClick={() => setConfirmDelete(false)}
                            >
                              Annuler
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
