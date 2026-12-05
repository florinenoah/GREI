export default function WhatsAppButton() {
  const phone = process.env.NEXT_PUBLIC_GREI_WHATSAPP_NUMBER?.replace(/\D/g, "") || "237687686682";
  const message = encodeURIComponent("Bonjour GREI, j’ai une question.");

  return (
    <a className="whatsapp-floating" href={`https://wa.me/${phone}?text=${message}`} target="_blank" rel="noreferrer" aria-label="Contacter GREI sur WhatsApp">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3.5 20l1.2-4.4a8.2 8.2 0 1 1 15.5-3.9Z" />
        <path d="M8.2 8.4c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .5l-.5.6c-.2.2-.2.4 0 .6.4.7 1 1.2 1.7 1.6.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.5.7c.2.1.3.2.3.4-.1.6-.4 1.2-.9 1.5-.5.4-1.1.5-1.7.3-1-.3-2.1-.8-3.2-1.8-1-.9-1.7-2-2-3-.2-.7-.1-1.3.2-1.9Z" />
      </svg>
    </a>
  );
}
