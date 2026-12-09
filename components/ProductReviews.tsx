"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useStore } from "@/components/StoreProvider";

type ProductReview = {
  id: string;
  product_id: number;
  reviewer_email: string;
  reviewer_name: string;
  rating: number;
  title: string;
  body: string;
  created_at: string;
  status: "visible" | "pending_review" | "hidden";
};

const REVIEWS_KEY = "grei-product-reviews-v1";

export default function ProductReviews({ productId }: { productId: number }) {
  const { activeAccount, setAccountModalOpen } = useStore();
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REVIEWS_KEY);
      const allReviews = saved ? (JSON.parse(saved) as ProductReview[]) : [];
      setReviews(allReviews.filter((review) => review.product_id === productId));
      setNotice("");
    } catch {
      setReviews([]);
      setNotice("Les avis enregistrés sur cet appareil n’ont pas pu être lus.");
    }
    setLoaded(true);
  }, [productId]);

  useEffect(() => {
    if (!loaded) return;
    try {
      const saved = window.localStorage.getItem(REVIEWS_KEY);
      const allReviews = saved ? (JSON.parse(saved) as ProductReview[]) : [];
      const otherReviews = allReviews.filter((review) => review.product_id !== productId);
      window.localStorage.setItem(REVIEWS_KEY, JSON.stringify([...otherReviews, ...reviews]));
    } catch {
      setNotice("L’avis n’a pas pu être enregistré sur cet appareil.");
    }
  }, [loaded, productId, reviews]);

  const publishedReviews = useMemo(
    () => reviews.filter((review) => review.status === "visible"),
    [reviews]
  );
  const ownReview = reviews.find((review) => review.reviewer_email === activeAccount?.email);
  const averageRating = publishedReviews.length
    ? publishedReviews.reduce((sum, review) => sum + review.rating, 0) / publishedReviews.length
    : 0;

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeAccount) {
      setNotice("Connectez-vous pour déposer un avis.");
      return;
    }
    if (title.trim().length < 4 || body.trim().length < 20) {
      setNotice("Le titre doit contenir 4 caractères et votre avis 20 caractères minimum.");
      return;
    }

    const newReview: ProductReview = {
        id: `review-${Date.now()}`,
        product_id: productId,
        reviewer_email: activeAccount.email,
        reviewer_name: activeAccount.firstName,
        rating,
        title: title.trim(),
        body: body.trim(),
        created_at: new Date().toISOString(),
        status: "pending_review",
      };
    setReviews((current) => [...current, newReview]);
    setTitle("");
    setBody("");
    setNotice("Merci. Votre avis est enregistré sur cet appareil, en attente de modération.");
  }

  return (
    <section className="product-reviews-band" aria-labelledby="product-reviews-heading">
      <div className="section-container product-reviews-content">
        <div className="section-header-row">
          <div>
            <span className="section-eyebrow">Avis des clientes</span>
            <h2 id="product-reviews-heading">Avis sur ce produit</h2>
            <p className="section-lead">
              {publishedReviews.length
                ? `${averageRating.toFixed(1)} / 5 · ${publishedReviews.length} avis publié${publishedReviews.length > 1 ? "s" : ""}`
                : "Aucun avis publié pour le moment."}
            </p>
          </div>
        </div>

        {notice && <p className="form-error" role="status">{notice}</p>}
        {!loaded && <p className="community-empty-state">Chargement des avis...</p>}

        {publishedReviews.map((review) => (
          <article className="product-review-card" key={review.id}>
            <div className="product-review-meta">
              <span aria-label={`${review.rating} étoiles sur 5`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
              <time dateTime={review.created_at}>
                {new Date(review.created_at).toLocaleDateString("fr-FR")}
              </time>
            </div>
            <h3>{review.title}</h3>
            <p className="community-post-author">Par {review.reviewer_name}</p>
            <p>{review.body}</p>
          </article>
        ))}

        {ownReview?.status === "pending_review" && (
          <p className="community-pending-note" role="status">
            Votre avis est en attente de modération avant publication.
          </p>
        )}
        {ownReview?.status === "hidden" && (
          <p className="community-pending-note" role="status">
            Votre avis n’a pas été publié après modération.
          </p>
        )}

        {ownReview ? (
          ownReview.status === "visible" && (
            <p className="section-lead">Vous avez déjà publié un avis sur ce produit.</p>
          )
        ) : activeAccount ? (
          <form className="product-review-form" onSubmit={submitReview}>
            <h3>Partager votre avis</h3>
            <label>
              <span>Votre note</span>
              <select value={rating} onChange={(event) => setRating(Number(event.target.value))}>
                {[5, 4, 3, 2, 1].map((value) => (
                  <option value={value} key={value}>{value} / 5</option>
                ))}
              </select>
            </label>
            <label>
              <span>Titre</span>
              <input value={title} onChange={(event) => setTitle(event.target.value)} minLength={4} maxLength={100} required />
            </label>
            <label>
              <span>Votre avis</span>
              <textarea value={body} onChange={(event) => setBody(event.target.value)} minLength={20} maxLength={1200} rows={4} required />
            </label>
            <button type="submit" className="btn-primary">Enregistrer mon avis</button>
          </form>
        ) : (
          <div className="community-signin-prompt">
            <p>Connectez-vous pour partager un avis sur ce produit.</p>
            <button type="button" className="btn-primary" onClick={() => setAccountModalOpen(true)}>
              Se connecter ou créer un compte
            </button>
          </div>
        )}
        <p className="product-reviews-disclaimer">
          Les avis sont modérés, mais ne sont pas vérifiés par un achat. Ils reflètent l’expérience de leurs auteurs et ne remplacent pas un conseil médical.
        </p>
      </div>
    </section>
  );
}
