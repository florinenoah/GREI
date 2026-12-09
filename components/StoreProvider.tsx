"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { formatPrice, products, type Product } from "@/lib/catalog";

export type CartLine = {
  product: Product;
  quantity: number;
};

export type OrderRecord = {
  id: string;
  createdAt: string;
  items: { productId: number; name: string; price: number; quantity: number }[];
  total: number;
  customerName: string;
  city: string;
  phone: string;
  note?: string;
};

export type UserAccount = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  skinType: string;
  hairTexture: string;
  notes: string;
  signedIn: boolean;
  createdAt: string;
};

export type ChatMessage = {
  from: "grei" | "you";
  text: string;
};

type StoreContextValue = {
  hydrated: boolean;
  authError: string;
  account: UserAccount | null;
  activeAccount: UserAccount | null;
  entryLoaderOpen: boolean;
  setEntryLoaderOpen: (open: boolean) => void;
  signInOrRegister: (data: {
    firstName: string;
    lastName?: string;
    email: string;
    phone?: string;
    city?: string;
    skinType?: string;
    hairTexture?: string;
  }) => void;
  signInExisting: (email: string) => boolean;
  updateAccount: (patch: Partial<UserAccount>) => void;
  signOut: () => void;
  deleteAccount: () => void;
  cart: CartLine[];
  cartCount: number;
  cartTotal: number;
  addToCart: (product: Product, qty?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: number, delta: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  wishlist: number[];
  savedProducts: Product[];
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  orders: OrderRecord[];
  submitWhatsAppOrder: (details: { customerName: string; city: string; phone: string; note?: string }) => void;
  reorderFromHistory: (order: OrderRecord) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishOpen: boolean;
  setWishOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  accountModalOpen: boolean;
  setAccountModalOpen: (open: boolean) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  messages: ChatMessage[];
  assistantBusy: boolean;
  sendMessage: (text: string) => Promise<void>;
  startSkinGuide: (prompt: string) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

const INITIAL_CHAT: ChatMessage[] = [
  {
    from: "grei",
    text: "Bonjour, je suis l’assistante GREI. Comment se comporte votre peau au quotidien : est-elle sèche, grasse, mixte, normale ou sensible ?",
  },
];

const CART_KEY = "grei-cart-v1";
const ACCOUNT_KEY = "grei-account-v2";
const ACCOUNTS_KEY = "grei-accounts-v1";
const LEGACY_ACCOUNT_KEY = "grei-account";
const WISH_KEY = "grei-wishlist-v2";
const ORDERS_KEY = "grei-orders-v2";

function upsertLocalAccount(accounts: UserAccount[], profile: UserAccount) {
  const email = profile.email.trim().toLowerCase();
  const existingIndex = accounts.findIndex(
    (item) => item.email.trim().toLowerCase() === email
  );
  if (existingIndex < 0) return [...accounts, profile];
  return accounts.map((item, index) => (index === existingIndex ? profile : item));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [authError, setAuthError] = useState("");
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [entryLoaderOpen, setEntryLoaderOpen] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadedDataScope, setLoadedDataScope] = useState("");
  const accountDataScope = account?.email.trim().toLowerCase() || "guest";
  const wishlistStorageKey = `${WISH_KEY}:${accountDataScope}`;
  const ordersStorageKey = `${ORDERS_KEY}:${accountDataScope}`;

  const [cartOpen, setCartOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT);

  useEffect(() => {
    try {
      const savedAccounts = window.localStorage.getItem(ACCOUNTS_KEY);
      if (savedAccounts) {
        const parsedAccounts = JSON.parse(savedAccounts) as UserAccount[];
        const validAccounts = parsedAccounts.filter(
          (profile) => typeof profile.email === "string" && profile.email.trim().length > 0
        );
        setAccounts(validAccounts);
      }

      const savedAccount = window.localStorage.getItem(ACCOUNT_KEY);
      if (savedAccount) {
        const parsedAccount = JSON.parse(savedAccount) as UserAccount & { complexion?: string };
        delete parsedAccount.complexion;
        setAccount(parsedAccount);
        setAccounts((current) => upsertLocalAccount(current, parsedAccount));
      } else {
        const legacy = window.localStorage.getItem(LEGACY_ACCOUNT_KEY);
        if (legacy) {
          const parsed = JSON.parse(legacy) as { name?: string; email?: string };
          if (parsed.email) {
            const migrated: UserAccount = {
              firstName: parsed.name || "Client GREI",
              lastName: "",
              email: parsed.email,
              phone: "",
              city: "Yaoundé",
              address: "",
              skinType: "",
              hairTexture: "",
              notes: "",
              signedIn: true,
              createdAt: new Date().toISOString(),
            };
            setAccount(migrated);
            setAccounts((current) => upsertLocalAccount(current, migrated));
            window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(migrated));
          }
          window.localStorage.removeItem(LEGACY_ACCOUNT_KEY);
        }
      }

      const savedCart = window.localStorage.getItem(CART_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as { productId: number; quantity: number }[];
        const rebuilt = parsed
          .map((item) => {
            const product = products.find((p) => p.id === item.productId);
            return product && item.quantity > 0 ? { product, quantity: item.quantity } : null;
          })
          .filter((item): item is CartLine => item !== null);
        setCart(rebuilt);
      }
    } catch {
      setAuthError("Les données enregistrées localement n’ont pas pu être lues.");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const savedWish = window.localStorage.getItem(wishlistStorageKey);
      const ids = savedWish ? (JSON.parse(savedWish) as number[]) : [];
      const savedOrders = window.localStorage.getItem(ordersStorageKey);
      const localOrders = savedOrders ? (JSON.parse(savedOrders) as OrderRecord[]) : [];
      setWishlist(ids.filter((id) => products.some((product) => product.id === id)));
      setOrders(localOrders);
      setLoadedDataScope(accountDataScope);
    } catch {
      setWishlist([]);
      setOrders([]);
      setAuthError("Les favoris ou commandes enregistrés sur cet appareil sont illisibles.");
      setLoadedDataScope(accountDataScope);
    }
  }, [accountDataScope, hydrated, ordersStorageKey, wishlistStorageKey]);

  useEffect(() => {
    if (!hydrated) return;
    if (account) {
      window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
    } else {
      window.localStorage.removeItem(ACCOUNT_KEY);
    }
  }, [account, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  }, [accounts, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      CART_KEY,
      JSON.stringify(cart.map((line) => ({ productId: line.product.id, quantity: line.quantity })))
    );
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated || loadedDataScope !== accountDataScope) return;
    window.localStorage.setItem(wishlistStorageKey, JSON.stringify(wishlist));
  }, [accountDataScope, loadedDataScope, hydrated, wishlist, wishlistStorageKey]);

  useEffect(() => {
    if (!hydrated || loadedDataScope !== accountDataScope) return;
    window.localStorage.setItem(ordersStorageKey, JSON.stringify(orders));
  }, [accountDataScope, loadedDataScope, hydrated, orders, ordersStorageKey]);

  const activeAccount = account?.signedIn ? account : null;
  const scopedWishlist = loadedDataScope === accountDataScope ? wishlist : [];
  const scopedOrders = loadedDataScope === accountDataScope ? orders : [];

  function signInOrRegister(data: {
    firstName: string;
    lastName?: string;
    email: string;
    phone?: string;
    city?: string;
    skinType?: string;
    hairTexture?: string;
  }) {
    const cleanEmail = data.email.trim().toLowerCase();
    const existingProfile = accounts.find(
      (profile) => profile.email.trim().toLowerCase() === cleanEmail
    );
    if (existingProfile) {
      const updatedProfile = {
        ...existingProfile,
        firstName: data.firstName.trim() || existingProfile.firstName,
        lastName: data.lastName !== undefined ? data.lastName.trim() : existingProfile.lastName,
        phone: data.phone !== undefined ? data.phone.trim() : existingProfile.phone,
        city: data.city !== undefined ? data.city.trim() : existingProfile.city,
        skinType: data.skinType !== undefined ? data.skinType : existingProfile.skinType,
        hairTexture: data.hairTexture !== undefined ? data.hairTexture : existingProfile.hairTexture,
        signedIn: true,
      };
      setAccount(updatedProfile);
      setAccounts((current) => upsertLocalAccount(current, updatedProfile));
      setAuthError("");
      setEntryLoaderOpen(true);
      return;
    }

    const newAccount: UserAccount = {
      firstName: data.firstName.trim(),
      lastName: (data.lastName || "").trim(),
      email: cleanEmail,
      phone: (data.phone || "").trim(),
      city: (data.city || "Yaoundé").trim(),
      address: "",
      skinType: data.skinType || "",
      hairTexture: data.hairTexture || "",
      notes: "",
      signedIn: true,
      createdAt: new Date().toISOString(),
    };
    setAccount(newAccount);
    setAccounts((current) => upsertLocalAccount(current, newAccount));
    setAuthError("");
    setEntryLoaderOpen(true);
  }

  function signInExisting(email: string): boolean {
    const cleanEmail = email.trim().toLowerCase();
    const existingProfile = accounts.find(
      (profile) => profile.email.trim().toLowerCase() === cleanEmail
    );
    if (!existingProfile) return false;
    const signedInProfile = { ...existingProfile, signedIn: true };
    setAccount(signedInProfile);
    setAccounts((current) => upsertLocalAccount(current, signedInProfile));
    setAuthError("");
    setEntryLoaderOpen(true);
    return true;
  }

  function updateAccount(patch: Partial<UserAccount>) {
    if (!account) return;
    const updatedProfile = { ...account, ...patch };
    setAccount(updatedProfile);
    setAccounts((current) =>
      upsertLocalAccount(
        current.filter(
          (profile) => profile.email.trim().toLowerCase() !== account.email.trim().toLowerCase()
        ),
        updatedProfile
      )
    );
  }

  function signOut() {
    if (!account) return;
    const signedOutProfile = { ...account, signedIn: false };
    setAccount(signedOutProfile);
    setAccounts((current) => upsertLocalAccount(current, signedOutProfile));
    setEntryLoaderOpen(false);
  }

  function deleteAccount() {
    if (account) {
      const emailScope = account.email.trim().toLowerCase();
      try {
        window.localStorage.removeItem(`${WISH_KEY}:${emailScope}`);
        window.localStorage.removeItem(`${ORDERS_KEY}:${emailScope}`);
        window.localStorage.removeItem(`grei-routine-v1:${account.email.toLocaleLowerCase("fr-FR")}`);
        window.localStorage.removeItem(ACCOUNT_KEY);
      } catch {
        setAuthError("Le profil n’a pas pu être entièrement supprimé de cet appareil.");
        return;
      }
      setAccounts((current) =>
        current.filter((profile) => profile.email.trim().toLowerCase() !== emailScope)
      );
    }
    setAccount(null);
    setEntryLoaderOpen(false);
    setOrders([]);
    setWishlist([]);
    setAuthError("");
  }

  function addToCart(product: Product, qty = 1, openDrawer = true) {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) {
        return current.map((line) =>
          line.product.id === product.id ? { ...line, quantity: line.quantity + qty } : line
        );
      }
      return [...current, { product, quantity: qty }];
    });
    if (openDrawer) setCartOpen(true);
  }

  function updateQuantity(productId: number, delta: number) {
    setCart((current) =>
      current.flatMap((line) => {
        if (line.product.id !== productId) return [line];
        const nextQty = line.quantity + delta;
        return nextQty > 0 ? [{ ...line, quantity: nextQty }] : [];
      })
    );
  }

  function removeFromCart(productId: number) {
    setCart((current) => current.filter((line) => line.product.id !== productId));
  }

  function clearCart() {
    setCart([]);
  }

  function toggleWishlist(productId: number) {
    setWishlist((current) =>
      current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]
    );
  }

  const isWishlisted = (productId: number) => scopedWishlist.includes(productId);
  const savedProducts = useMemo(() => products.filter((p) => scopedWishlist.includes(p.id)), [scopedWishlist]);
  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0), [cart]);

  function submitWhatsAppOrder(details: { customerName: string; city: string; phone: string; note?: string }) {
    const cleanName = details.customerName.trim();
    if (!cleanName || cart.length === 0) return;

    const record: OrderRecord = {
      id: `GREI-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      items: cart.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
      })),
      total: cartTotal,
      customerName: cleanName,
      city: details.city.trim() || "Yaoundé",
      phone: details.phone.trim(),
      note: details.note?.trim(),
    };
    const whatsappNumber = process.env.NEXT_PUBLIC_GREI_WHATSAPP_NUMBER?.replace(/\D/g, "") || "237687686682";
    const lines = cart.map(({ product, quantity }) => `- ${product.name} (x${quantity}) : ${formatPrice(product.price * quantity)}`);
    const messageParts = [
      `Bonjour GREI,`,
      ``,
      `Je souhaite confirmer ma commande (${record.id}) :`,
      ...lines,
      ``,
      `Total estimé : ${formatPrice(cartTotal)}`,
      `Nom : ${cleanName}`,
      details.city.trim() ? `Ville / Quartier : ${details.city.trim()}` : "",
      details.phone.trim() ? `Téléphone : ${details.phone.trim()}` : "",
      details.note?.trim() ? `Précision : ${details.note.trim()}` : "",
      ``,
      `Merci !`,
    ].filter(Boolean);

    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(messageParts.join("\n"))}`, "_blank", "noopener,noreferrer");

    setOrders((current) => [record, ...current]);
  }

  function reorderFromHistory(order: OrderRecord) {
    order.items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (product) addToCart(product, item.quantity, false);
    });
    setCartOpen(true);
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || assistantBusy) return;
    const updated = [...messages, { from: "you" as const, text: clean }];
    setMessages(updated);
    setAssistantBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.slice(-18).map(({ from, text: content }) => ({
            role: from === "you" ? "user" : "assistant",
            content,
          })),
        }),
      });
      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error ?? "La réponse n’a pas pu être préparée.");
      }
      setMessages((current) => [...current, { from: "grei", text: data.reply! }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          from: "grei",
          text:
            error instanceof Error
              ? error.message
              : "Connexion momentanément indisponible. Réessayez ou écrivez-nous sur WhatsApp.",
        },
      ]);
    } finally {
      setAssistantBusy(false);
    }
  }

  function startSkinGuide(prompt: string) {
    setAssistantOpen(true);
    window.setTimeout(() => {
      void sendMessage(prompt);
    }, 100);
  }

  return (
    <StoreContext.Provider
      value={{
        hydrated,
        authError,
        account,
        activeAccount,
        entryLoaderOpen,
        setEntryLoaderOpen,
        signInOrRegister,
        signInExisting,
        updateAccount,
        signOut,
        deleteAccount,
        cart,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        wishlist: scopedWishlist,
        savedProducts,
        toggleWishlist,
        isWishlisted,
        orders: scopedOrders,
        submitWhatsAppOrder,
        reorderFromHistory,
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
        startSkinGuide,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
