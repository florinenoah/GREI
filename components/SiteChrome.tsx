"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { formatPrice, products } from "@/lib/catalog";
import { useStore } from "@/components/StoreProvider";
import EntryLoader from "@/components/EntryLoader";
import Packshot from "@/components/Packshot";
import BrandLogo from "@/components/BrandLogo";
import {
  BagIcon,
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  HeartIcon,
  LogOutIcon,
  MessageIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  UserIcon,
  WhatsAppIcon,
} from "@/components/Icons";

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/boutique", label: "Boutique" },
  { href: "/soins", label: "Soins visage" },
  { href: "/cheveux", label: "Cheveux" },
  { href: "/journal", label: "Journal" },
  { href: "/histoire", label: "La Maison" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    activeAccount,
    cartCount,
    wishlist,
    setCartOpen,
    setWishOpen,
    setSearchOpen,
    setAccountModalOpen,
  } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const initials = activeAccount
    ? `${activeAccount.firstName.charAt(0)}${activeAccount.lastName ? activeAccount.lastName.charAt(0) : ""}`.toUpperCase()
    : "";

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
        >
          <span />
          <span />
        </button>

        <Link className="brand-wordmark" href="/" aria-label="GREI, revenir à l’accueil">
          <BrandLogo className="site-brand-logo" />
        </Link>

        <nav className={menuOpen ? "site-nav open" : "site-nav"} aria-label="Navigation principale">
          {navLinks.map((item) => {
            const isHome = item.href === "/";
            const isActive = isHome
              ? pathname === "/"
              : pathname === item.href || (item.href === "/boutique" && pathname.startsWith("/produits/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  isHome
                    ? isActive
                      ? "nav-link nav-home-btn active"
                      : "nav-link nav-home-btn"
                    : isActive
                      ? "nav-link active"
                      : "nav-link"
                }
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
          <Link
            href="/compte"
            className={pathname === "/compte" ? "nav-link nav-account-mobile active" : "nav-link nav-account-mobile"}
          >
            Mon compte
          </Link>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="header-icon-btn"
            aria-label="Rechercher un soin"
            onClick={() => setSearchOpen(true)}
          >
            <SearchIcon size={20} />
          </button>

          <button
            type="button"
            className={activeAccount ? "header-icon-btn account-active" : "header-icon-btn"}
            aria-label={activeAccount ? `Compte de ${activeAccount.firstName}` : "Mon compte GREI"}
            onClick={() => {
              if (activeAccount) {
                router.push("/compte");
              } else {
                setAccountModalOpen(true);
              }
            }}
          >
            {hydrated && activeAccount ? (
              <span className="account-initials">{initials}</span>
            ) : (
              <UserIcon size={20} />
            )}
          </button>

          <button
            type="button"
            className="header-icon-btn"
            aria-label={`Favoris (${wishlist.length})`}
            onClick={() => setWishOpen(true)}
          >
            <HeartIcon size={20} filled={hydrated && wishlist.length > 0} />
            {hydrated && wishlist.length > 0 && <span className="header-count">{wishlist.length}</span>}
          </button>

          <button
            type="button"
            className="header-icon-btn"
            aria-label={`Panier (${cartCount})`}
            onClick={() => setCartOpen(true)}
          >
            <BagIcon size={20} />
            {hydrated && cartCount > 0 && <span className="header-count">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { setAssistantOpen } = useStore();
  const whatsappNumber = process.env.NEXT_PUBLIC_GREI_WHATSAPP_NUMBER?.replace(/\D/g, "") || "237687686682";

  return (
    <footer className="site-footer">
      <div className="site-footer-top">
        <div className="site-footer-brand">
          <Link className="brand-wordmark footer-wordmark" href="/" aria-label="GREI, revenir à l’accueil">
            <BrandLogo className="footer-brand-logo" />
          </Link>
          <p>
            Des soins formulés pour accompagner les différents types de peau et les textures capillaires.
          </p>
        </div>
        <a className="footer-top-link" href="#top">
          Revenir en haut
        </a>
      </div>

      <div className="site-footer-grid">
        <div className="footer-col">
          <h4>Boutique</h4>
          <Link href="/boutique">Tous les soins</Link>
          <Link href="/soins">Soins du visage</Link>
          <Link href="/cheveux">Soins des cheveux</Link>
          <Link href="/boutique?categorie=Hydratants">Hydratants visage</Link>
          <Link href="/boutique?categorie=Protection">Protection solaire</Link>
        </div>

        <div className="footer-col">
          <h4>Accompagnement</h4>
          <Link href="/compte">Mon espace compte</Link>
          <Link href="/soins#guide-peau">Quiz pour identifier son type de peau</Link>
          <Link href="/dermatologie">Accompagnement dermatologique</Link>
          <Link href="/premium">Grei Premium</Link>
          <button type="button" onClick={() => setAssistantOpen(true)}>
            Ouvrir l’assistant GREI
          </button>
          <Link href="/livraison">Livraison et commandes</Link>
        </div>

        <div className="footer-col">
          <h4>La Maison GREI</h4>
          <Link href="/">Accueil</Link>
          <Link href="/histoire">Notre histoire</Link>
          <Link href="/journal">Le journal éditorial</Link>
          <Link href="/faq">Questions fréquentes</Link>
        </div>

        <div className="footer-col">
          <h4>Contact et atelier</h4>
          <a href="mailto:hello@grei.care">hello@grei.care</a>
          <a
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Bonjour GREI, j’ai une question.")}`}
            target="_blank"
            rel="noreferrer"
          >
            Discuter sur WhatsApp
          </a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer">
            Instagram
          </a>
          <span className="footer-location">Yaoundé, Cameroun</span>
        </div>
      </div>

      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} GREI. Tous droits réservés.</span>
        <div className="footer-legal">
          <Link href="/livraison">Modalités de commande</Link>
          <a href="mailto:hello@grei.care?subject=Confidentialite">Confidentialité</a>
          <a href="mailto:hello@grei.care?subject=Conditions">Conditions d’utilisation</a>
        </div>
      </div>
    </footer>
  );
}

export function GlobalOverlays() {
  const router = useRouter();
  const {
    account,
    activeAccount,
    entryLoaderOpen,
    setEntryLoaderOpen,
    signInOrRegister,
    signInExisting,
    signOut,
    cart,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
    addToCart,
    savedProducts,
    toggleWishlist,
    submitWhatsAppOrder,
    cartOpen,
    setCartOpen,
    wishOpen,
    setWishOpen,
    searchOpen,
    setSearchOpen,
    accountModalOpen,
    setAccountModalOpen,
    assistantOpen,
    setAssistantOpen,
    messages,
    assistantBusy,
    sendMessage,
  } = useStore();

  const [orderName, setOrderName] = useState("");
  const [orderCity, setOrderCity] = useState("Yaoundé");
  const [orderPhone, setOrderPhone] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [orderError, setOrderError] = useState("");
  const [wishlistFeedback, setWishlistFeedback] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [chatInput, setChatInput] = useState("");
  const closeEntryLoader = useCallback(() => setEntryLoaderOpen(false), [setEntryLoaderOpen]);

  const [authTab, setAuthTab] = useState<"register" | "login">("register");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginFeedback, setLoginFeedback] = useState("");

  const whatsappNumber = process.env.NEXT_PUBLIC_GREI_WHATSAPP_NUMBER?.replace(/\D/g, "") || "237687686682";

  useEffect(() => {
    if (activeAccount) {
      setOrderName((prev) => prev || `${activeAccount.firstName} ${activeAccount.lastName}`.trim());
      setOrderCity((prev) => activeAccount.city || prev);
      setOrderPhone((prev) => activeAccount.phone || prev);
    }
  }, [activeAccount]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.category} ${p.detail}`.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  function handleCheckout(event: FormEvent) {
    event.preventDefault();
    if (!orderName.trim()) {
      setOrderError("Veuillez renseigner votre nom pour préparer la commande.");
      return;
    }
    setOrderError("");
    submitWhatsAppOrder({
      customerName: orderName,
      city: orderCity,
      phone: orderPhone,
      note: orderNote,
    });
  }

  async function handleRemoveFavorite(productId: number) {
    try {
      await toggleWishlist(productId);
      setWishlistFeedback("");
    } catch (error) {
      setWishlistFeedback(error instanceof Error ? error.message : "Le favori n’a pas pu être retiré.");
    }
  }

  function handleRegisterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    signInOrRegister({
      firstName: String(form.get("firstName") || ""),
      lastName: String(form.get("lastName") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      city: String(form.get("city") || "Yaoundé"),
    });
    setAccountModalOpen(false);
    router.push("/compte");
  }

  function handleLoginSubmit(event: FormEvent) {
    event.preventDefault();
    if (signInExisting(loginEmail)) {
      setLoginFeedback("");
      setAccountModalOpen(false);
      router.push("/compte");
    } else {
      setLoginFeedback("Aucun profil trouvé avec cette adresse sur cet appareil. Créez votre espace.");
    }
  }

  function handleSignOut() {
    signOut();
  }

  async function handleChatSubmit(event: FormEvent) {
    event.preventDefault();
    if (!chatInput.trim()) return;
    const text = chatInput;
    setChatInput("");
    await sendMessage(text);
  }

  return (
    <>
      {entryLoaderOpen && <EntryLoader onComplete={closeEntryLoader} />}
      <div className="floating-dock">
        <button
          type="button"
          className="dock-assistant-btn"
          onClick={() => setAssistantOpen(!assistantOpen)}
          aria-label={assistantOpen ? "Fermer l’assistant GREI" : "Ouvrir l’assistant GREI"}
        >
          <MessageIcon size={20} />
          <span>Conseil peau</span>
        </button>

        <a
          className="dock-whatsapp-btn"
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Bonjour GREI, j’ai une question.")}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Contacter GREI sur WhatsApp"
        >
          <WhatsAppIcon size={22} />
        </a>
      </div>

      <AnimatePresence>
        {assistantOpen && (
          <motion.aside
            className="assistant-panel"
            id="assistant"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.18 }}
            aria-label="Assistant conseil GREI"
          >
            <div className="assistant-head">
              <div className="assistant-mark">g</div>
              <div className="assistant-title-wrap">
                <strong>Assistant GREI</strong>
                <span>Conseils peau et cheveux</span>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setAssistantOpen(false)}
                aria-label="Fermer l’assistant"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="assistant-messages">
              {messages.map((message, index) => (
                <p className={`chat-bubble ${message.from}`} key={`${index}-${message.from}`}>
                  {message.text}
                </p>
              ))}
              {assistantBusy && <p className="assistant-thinking">GREI prépare votre réponse...</p>}
            </div>

            <div className="assistant-prompts">
              <button type="button" onClick={() => void sendMessage("J’ai la peau mixte. Comment commencer une routine ?")}>
                Peau mixte
              </button>
              <button type="button" onClick={() => void sendMessage("J’ai la peau sensible. Quels gestes doux adopter ?")}>
                Peau sensible
              </button>
              <button type="button" onClick={() => void sendMessage("Comment choisir des soins pour mes cheveux crépus ?")}>
                Soin des cheveux
              </button>
            </div>

            <form className="assistant-input" onSubmit={handleChatSubmit}>
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Écrivez votre question ici..."
                aria-label="Votre message"
              />
              <button type="submit" aria-label="Envoyer le message" disabled={assistantBusy}>
                <SendIcon size={18} />
              </button>
            </form>
            <p className="assistant-note">
              Conseils généraux de routine, sans diagnostic médical.
            </p>
          </motion.aside>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.button
              type="button"
              className="drawer-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              aria-label="Fermer le panier"
            />
            <motion.aside
              className="drawer-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.22 }}
              aria-label="Votre panier"
            >
              <div className="drawer-head">
                <div>
                  <h3>Votre panier</h3>
                  <p>{cartCount} {cartCount > 1 ? "articles sélectionnés" : "article sélectionné"}</p>
                </div>
                <button type="button" className="icon-close-btn" onClick={() => setCartOpen(false)} aria-label="Fermer">
                  <CloseIcon size={20} />
                </button>
              </div>

              <div className="drawer-body">
                {cart.length === 0 ? (
                  <div className="drawer-empty">
                    <p>Votre panier est actuellement vide.</p>
                    <Link
                      href="/boutique"
                      className="btn-secondary"
                      onClick={() => setCartOpen(false)}
                    >
                      Parcourir les soins
                    </Link>
                  </div>
                ) : (
                  cart.map(({ product, quantity }) => (
                    <div className="drawer-line" key={product.id}>
                      <div className="drawer-thumb">
                        <Packshot product={product} />
                      </div>
                      <div className="drawer-line-info">
                        <Link href={`/produits/${product.slug}`} onClick={() => setCartOpen(false)}>
                          {product.name}
                        </Link>
                        <span className="drawer-line-price">{formatPrice(product.price * quantity)}</span>
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, -1)}
                            aria-label={`Diminuer ${product.name}`}
                          >
                            <MinusIcon size={14} />
                          </button>
                          <span>{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, 1)}
                            aria-label={`Augmenter ${product.name}`}
                          >
                            <PlusIcon size={14} />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="drawer-remove-btn"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Retirer ${product.name}`}
                      >
                        <CloseIcon size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <form className="drawer-footer" onSubmit={handleCheckout}>
                  <div className="checkout-fields">
                    <label>
                      <span>Nom complet</span>
                      <input
                        value={orderName}
                        onChange={(e) => setOrderName(e.target.value)}
                        placeholder="Votre nom et prénom"
                        required
                      />
                    </label>
                    <div className="checkout-row">
                      <label>
                        <span>Ville</span>
                        <input
                          value={orderCity}
                          onChange={(e) => setOrderCity(e.target.value)}
                          placeholder="Yaoundé, Douala..."
                        />
                      </label>
                      <label>
                        <span>Téléphone</span>
                        <input
                          value={orderPhone}
                          onChange={(e) => setOrderPhone(e.target.value)}
                          placeholder="Numéro WhatsApp"
                        />
                      </label>
                    </div>
                    <label>
                      <span>Précision de livraison</span>
                      <input
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                        placeholder="Quartier ou créneau souhaité"
                      />
                    </label>
                  </div>

                  {orderError && <p className="form-error">{orderError}</p>}

                  <div className="drawer-total">
                    <span>Total estimé</span>
                    <strong>{formatPrice(cartTotal)}</strong>
                  </div>

                  <button type="submit" className="btn-primary full-width">
                    Commander sur WhatsApp
                  </button>
                  <p className="drawer-footnote">
                    Votre demande est enregistrée dans l’historique de cet appareil. La commande reste à confirmer avec notre équipe.
                  </p>
                </form>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {wishOpen && (
          <>
            <motion.button
              type="button"
              className="drawer-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWishOpen(false)}
              aria-label="Fermer les favoris"
            />
            <motion.aside
              className="drawer-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.22 }}
              aria-label="Vos favoris"
            >
              <div className="drawer-head">
                <div>
                  <h3>Vos favoris</h3>
                  <p>{savedProducts.length} {savedProducts.length > 1 ? "soins enregistrés" : "soin enregistré"}</p>
                </div>
                <button type="button" className="icon-close-btn" onClick={() => setWishOpen(false)} aria-label="Fermer">
                  <CloseIcon size={20} />
                </button>
              </div>

              <div className="drawer-body">
                {wishlistFeedback && <p className="form-error" role="status">{wishlistFeedback}</p>}
                {savedProducts.length === 0 ? (
                  <div className="drawer-empty">
                    <p>Enregistrez vos soins préférés pour les retrouver facilement ici et dans votre compte.</p>
                    <Link href="/boutique" className="btn-secondary" onClick={() => setWishOpen(false)}>
                      Découvrir la boutique
                    </Link>
                  </div>
                ) : (
                  savedProducts.map((product) => (
                    <div className="drawer-line" key={product.id}>
                      <div className="drawer-thumb">
                        <Packshot product={product} />
                      </div>
                      <div className="drawer-line-info">
                        <Link href={`/produits/${product.slug}`} onClick={() => setWishOpen(false)}>
                          {product.name}
                        </Link>
                        <span className="drawer-line-price">{formatPrice(product.price)}</span>
                        <button
                          type="button"
                          className="text-action-btn"
                          onClick={() => {
                            addToCart(product, 1, true);
                            setWishOpen(false);
                          }}
                        >
                          Ajouter au panier
                        </button>
                      </div>
                      <button
                        type="button"
                        className="drawer-remove-btn"
                        onClick={() => void handleRemoveFavorite(product.id)}
                        aria-label={`Retirer ${product.name} des favoris`}
                      >
                        <CloseIcon size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <div className="modal-scrim" onClick={() => setSearchOpen(false)}>
            <motion.div
              className="search-dialog"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Rechercher un soin GREI"
            >
              <div className="dialog-top">
                <h3>Rechercher un soin</h3>
                <button
                  type="button"
                  className="icon-close-btn"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                  aria-label="Fermer la recherche"
                >
                  <CloseIcon size={20} />
                </button>
              </div>
              <input
                autoFocus
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Crème, sérum, nettoyant, cheveux..."
              />
              <div className="search-results">
                {searchMatches.length === 0 ? (
                  <p className="search-empty">Aucun soin ne correspond à votre recherche.</p>
                ) : (
                  searchMatches.map((product) => (
                    <Link
                      key={product.id}
                      href={`/produits/${product.slug}`}
                      className="search-result-row"
                      onClick={() => setSearchOpen(false)}
                    >
                      <div className="search-result-thumb">
                        <Packshot product={product} />
                      </div>
                      <div className="search-result-meta">
                        <strong>{product.name}</strong>
                        <span>{product.detail}</span>
                      </div>
                      <span className="search-result-price">{formatPrice(product.price)}</span>
                      <ChevronRightIcon size={18} />
                    </Link>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {accountModalOpen && (
          <div className="modal-scrim" onClick={() => setAccountModalOpen(false)}>
            <motion.div
              className="account-dialog"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-account-title"
            >
              <button
                type="button"
                className="icon-close-btn modal-corner-close"
                onClick={() => setAccountModalOpen(false)}
                aria-label="Fermer"
              >
                <CloseIcon size={20} />
              </button>

              {activeAccount ? (
                <div className="account-quick-view">
                  <h3 id="modal-account-title">Bonjour, {activeAccount.firstName}</h3>
                  <p className="account-email-label">{activeAccount.email}</p>

                  <div className="account-summary-rows">
                    <div>
                      <span>Type de peau</span>
                      <strong>{activeAccount.skinType || "Non renseigné"}</strong>
                    </div>
                    <div>
                      <span>Texture de cheveux</span>
                      <strong>{activeAccount.hairTexture || "Non renseignée"}</strong>
                    </div>
                  </div>

                  <div className="account-quick-actions">
                    <button
                      type="button"
                      className="btn-primary full-width"
                      onClick={() => {
                        setAccountModalOpen(false);
                        router.push("/compte");
                      }}
                    >
                      Ouvrir mon espace compte
                    </button>
                    <button
                      type="button"
                      className="btn-outline full-width"
                      onClick={() => void handleSignOut()}
                    >
                      <LogOutIcon size={18} />
                      <span>Se déconnecter</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="account-auth-box">
                  <h3 id="modal-account-title">Votre espace GREI</h3>
                  <p className="account-auth-desc">
                    Enregistrez votre profil dans ce navigateur pour retrouver vos préférences.
                  </p>

                  <div className="auth-tabs">
                    <button
                      type="button"
                      className={authTab === "register" ? "auth-tab active" : "auth-tab"}
                      onClick={() => {
                        setAuthTab("register");
                        setLoginFeedback("");
                      }}
                    >
                      Créer un compte
                    </button>
                    <button
                      type="button"
                      className={authTab === "login" ? "auth-tab active" : "auth-tab"}
                      onClick={() => {
                        setAuthTab("login");
                        setLoginFeedback("");
                      }}
                    >
                      Se connecter
                    </button>
                  </div>

                  {authTab === "register" ? (
                    <form className="auth-form" onSubmit={handleRegisterSubmit}>
                      <div className="auth-row">
                        <label>
                          <span>Prénom</span>
                          <input name="firstName" required autoComplete="given-name" placeholder="Ex. Aminata" />
                        </label>
                        <label>
                          <span>Nom</span>
                          <input name="lastName" autoComplete="family-name" placeholder="Ex. Ndiaye" />
                        </label>
                      </div>
                      <label>
                        <span>Adresse email</span>
                        <input name="email" type="email" required autoComplete="email" defaultValue={loginEmail} placeholder="vous@exemple.com" />
                      </label>
                      <div className="auth-row">
                        <label>
                          <span>Téléphone WhatsApp</span>
                          <input name="phone" type="tel" autoComplete="tel" placeholder="+237 6..." />
                        </label>
                        <label>
                          <span>Ville</span>
                          <input name="city" defaultValue="Yaoundé" placeholder="Yaoundé" />
                        </label>
                      </div>
                      <button type="submit" className="btn-primary full-width">
                        Créer mon espace sur cet appareil
                      </button>
                      <p className="auth-footnote">
                        <CheckIcon size={15} />
                        <span>Profil conservé dans ce navigateur. Aucune donnée bancaire n’est demandée.</span>
                      </p>
                    </form>
                  ) : (
                    <form className="auth-form" onSubmit={handleLoginSubmit}>
                      <label>
                        <span>Adresse email du compte</span>
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          onChange={(e) => {
                            setLoginEmail(e.target.value);
                            setLoginFeedback("");
                          }}
                          placeholder={account?.email || "vous@exemple.com"}
                        />
                      </label>
                      {loginFeedback && (
                        <div className="form-error" role="alert">
                          <p>{loginFeedback}</p>
                          <p>
                            Cet espace est enregistré dans ce navigateur uniquement; l’adresse email ne permet pas de récupérer un profil absent.
                          </p>
                          <button
                            type="button"
                            className="text-action-btn"
                            onClick={() => {
                              setAuthTab("register");
                              setLoginFeedback("");
                            }}
                          >
                            Créer un profil avec cette adresse
                          </button>
                        </div>
                      )}
                      <button type="submit" className="btn-primary full-width">
                        Reprendre mon espace
                      </button>
                      <button
                        type="button"
                        className="text-action-btn"
                        onClick={() => {
                          setAccountModalOpen(false);
                          router.push("/compte");
                        }}
                      >
                        Ouvrir la page compte complète
                      </button>
                    </form>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
