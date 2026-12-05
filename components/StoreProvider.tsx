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
  complexion: string;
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
  account: UserAccount | null;
  activeAccount: UserAccount | null;
  signInOrRegister: (data: {
    firstName: string;
    lastName?: string;
    email: string;
    phone?: string;
    city?: string;
    complexion?: string;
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
    text: "Bonjour, je suis l’assistante GREI. Commençons par votre carnation (très claire à très foncée), puis votre type de peau : normale, sèche, grasse, mixte ou sensible. Ces deux repères sont distincts et m’aident à vous orienter avec justesse.",
  },
];

const ACCOUNT_KEY = "grei-account-v2";
const LEGACY_ACCOUNT_KEY = "grei-account";
const CART_KEY = "grei-cart-v1";
const WISH_KEY = "grei-wishlist-v1";
const ORDERS_KEY = "grei-orders-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT);

  useEffect(() => {
    try {
      const savedAccount = window.localStorage.getItem(ACCOUNT_KEY);
      if (savedAccount) {
        setAccount(JSON.parse(savedAccount) as UserAccount);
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
              complexion: "",
              skinType: "",
              hairTexture: "",
              notes: "",
              signedIn: true,
              createdAt: new Date().toISOString(),
            };
            setAccount(migrated);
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

      const savedWish = window.localStorage.getItem(WISH_KEY);
      if (savedWish) {
        const ids = JSON.parse(savedWish) as number[];
        setWishlist(ids.filter((id) => products.some((p) => p.id === id)));
      }

      const savedOrders = window.localStorage.getItem(ORDERS_KEY);
      if (savedOrders) {
        setOrders(JSON.parse(savedOrders) as OrderRecord[]);
      }
    } catch {
      // Ignore malformed storage entries
    } finally {
      setHydrated(true);
    }
  }, []);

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
    window.localStorage.setItem(
      CART_KEY,
      JSON.stringify(cart.map((line) => ({ productId: line.product.id, quantity: line.quantity })))
    );
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }, [orders, hydrated]);

  const activeAccount = account?.signedIn ? account : null;

  function signInOrRegister(data: {
    firstName: string;
    lastName?: string;
    email: string;
    phone?: string;
    city?: string;
    complexion?: string;
    skinType?: string;
    hairTexture?: string;
  }) {
    const cleanEmail = data.email.trim();
    const existingMatches = account && account.email.toLowerCase() === cleanEmail.toLowerCase();
    if (existingMatches && account) {
      setAccount({
        ...account,
        firstName: data.firstName.trim() || account.firstName,
        lastName: data.lastName !== undefined ? data.lastName.trim() : account.lastName,
        phone: data.phone !== undefined ? data.phone.trim() : account.phone,
        city: data.city !== undefined ? data.city.trim() : account.city,
        complexion: data.complexion !== undefined ? data.complexion : account.complexion,
        skinType: data.skinType !== undefined ? data.skinType : account.skinType,
        hairTexture: data.hairTexture !== undefined ? data.hairTexture : account.hairTexture,
        signedIn: true,
      });
      return;
    }

    const nextAccount: UserAccount = {
      firstName: data.firstName.trim(),
      lastName: (data.lastName || "").trim(),
      email: cleanEmail,
      phone: (data.phone || "").trim(),
      city: (data.city || "Yaoundé").trim(),
      address: "",
      complexion: data.complexion || "",
      skinType: data.skinType || "",
      hairTexture: data.hairTexture || "",
      notes: "",
      signedIn: true,
      createdAt: new Date().toISOString(),
    };
    setAccount(nextAccount);
  }

  function signInExisting(email: string): boolean {
    if (!account) return false;
    if (account.email.toLowerCase() === email.trim().toLowerCase()) {
      setAccount({ ...account, signedIn: true });
      return true;
    }
    return false;
  }

  function updateAccount(patch: Partial<UserAccount>) {
    setAccount((current) => (current ? { ...current, ...patch } : null));
  }

  function signOut() {
    setAccount((current) => (current ? { ...current, signedIn: false } : null));
  }

  function deleteAccount() {
    setAccount(null);
    setOrders([]);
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

  const isWishlisted = (productId: number) => wishlist.includes(productId);
  const savedProducts = useMemo(() => products.filter((p) => wishlist.includes(p.id)), [wishlist]);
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
    setOrders((current) => [record, ...current]);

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
        account,
        activeAccount,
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
        wishlist,
        savedProducts,
        toggleWishlist,
        isWishlisted,
        orders,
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
