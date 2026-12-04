"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import { clearLocalizedValidation, localizeFieldValidation } from "@/lib/userMessages";

type FormStatus = "idle" | "sending" | "success" | "error" | "unconfirmed" | "unavailable";

export default function ContactForm({ initialMessage = "" }: { initialMessage?: string }) {
  const [status, setStatus] = useState<FormStatus>("idle");
  const hasError = status === "error" || status === "unconfirmed" || status === "unavailable";

  useEffect(() => {
    if (status !== "success" && !hasError) return;

    const timeout = window.setTimeout(() => setStatus("idle"), 6000);
    return () => window.clearTimeout(timeout);
  }, [status, hasError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const form = event.currentTarget;

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus("unavailable");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const templateParams = {
      name: String(formData.get("name") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
    };

    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: templateParams,
        }),
      });

      if (!response.ok) {
        setStatus(response.status === 408 || response.status >= 500 ? "unconfirmed" : "error");
        return;
      }
      form.reset();
      setStatus("success");
    } catch {
      setStatus("unconfirmed");
    }
  }

  return (
    <form id="contact-form" onSubmit={handleSubmit} className="mt-5 scroll-mt-32 space-y-4"
      onInvalidCapture={event => localizeFieldValidation(event.target)}
      onInputCapture={event => clearLocalizedValidation(event.target)}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-semibold text-[#171717]">
          Nombre y apellido
          <input required name="name" type="text" autoComplete="name" className="mt-2 h-12 w-full rounded-md border border-black/15 bg-white px-4 touch-manipulation text-base outline-none transition lg:text-sm focus:border-[#B71C1C] focus:ring-2 focus:ring-[#B71C1C]/15" />
        </label>
        <label className="block text-sm font-semibold text-[#171717]">
          Teléfono
          <input required name="phone" type="tel" autoComplete="tel" className="mt-2 h-12 w-full rounded-md border border-black/15 bg-white px-4 touch-manipulation text-base outline-none transition lg:text-sm focus:border-[#B71C1C] focus:ring-2 focus:ring-[#B71C1C]/15" />
        </label>
      </div>
      <label className="block text-sm font-semibold text-[#171717]">
        Correo electrónico
        <input required name="email" type="email" autoComplete="email" className="mt-2 h-12 w-full rounded-md border border-black/15 bg-white px-4 touch-manipulation text-base outline-none transition lg:text-sm focus:border-[#B71C1C] focus:ring-2 focus:ring-[#B71C1C]/15" />
      </label>
      <label className="block text-sm font-semibold text-[#171717]">
        Mensaje
        <textarea required name="message" defaultValue={initialMessage} rows={5} className="mt-2 w-full resize-y rounded-md border border-black/15 bg-white px-4 py-3 touch-manipulation text-base outline-none transition lg:text-sm focus:border-[#B71C1C] focus:ring-2 focus:ring-[#B71C1C]/15" />
      </label>
      <Button type="submit" disabled={status === "sending"} className="w-full md:w-fit">
        {status === "sending" ? "Enviando…" : "Enviar consulta"}{" "}
        {status === "sending" ? <LoaderCircle aria-hidden="true" className="ml-2 h-4 w-4 animate-spin" /> : <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" strokeWidth={1.8} />}
      </Button>
      <p aria-live="polite" role={hasError ? "alert" : "status"} className={`text-sm ${hasError ? "text-red-700" : "text-black/65"}`}>
        {status === "success" && "¡Gracias! Recibimos tu consulta y nos comunicaremos con vos pronto."}
        {status === "error" && "No pudimos enviar tu consulta. Intentá nuevamente en unos minutos o escribinos por WhatsApp."}
        {status === "unavailable" && "El formulario de contacto no está disponible en este momento. Escribinos por WhatsApp."}
        {status === "unconfirmed" && "No pudimos confirmar el envío de tu consulta. Antes de reenviarla, escribinos por WhatsApp para verificar si la recibimos."}
      </p>
    </form>
  );
}
