"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe, Stripe } from "@stripe/stripe-js";
import { createPaymentIntent } from "@/services/payment";
import { getOrCreateBag } from "@/services/bag";
import { ApiError } from "@/services/http";
import PaymentForm from "@/components/PaymentForm";

export default function CheckoutPage() {
  const router = useRouter();
  const [clientSecret, setClientSecret] = useState("");
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPaymentIntent() {
      try {
        const bag = await getOrCreateBag();
        // Odoo crea el pedido y el cobro; la clave publicable de Stripe también viene de Odoo
        const data = await createPaymentIntent(bag.id);
        setStripePromise(loadStripe(data.publishableKey));
        setClientSecret(data.clientSecret);
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          // Para pagar hay que iniciar sesión (la bolsa se conserva)
          router.push("/auth");
          return;
        }
        setError(e instanceof Error ? e.message : "No se pudo preparar el pago");
      }
    }

    loadPaymentIntent();
  }, [router]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="p-10 text-red-600">{error}</p>
      </div>
    );
  }

  if (!clientSecret || !stripePromise) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="p-10">Cargando pago...</p>
      </div>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: "flat",
          variables: {
            colorPrimary: "#111111",
            colorBackground: "#ffffff",
            colorText: "#111111",
            colorTextSecondary: "#6b7280",
            colorDanger: "#dc2626",
            fontFamily: "Arial, sans-serif",
            fontSizeBase: "16px",
            spacingUnit: "5px",
            borderRadius: "14px",
          },
          rules: {
            ".Input": {
              border: "1px solid #e5e7eb",
              boxShadow: "none",
              padding: "14px",
            },
            ".Input:focus": {
              border: "1px solid #C7A0DD",
              boxShadow: "none",
            },
            ".Label": {
              color: "#111111",
              fontWeight: "500",
              marginBottom: "8px",
            },
            ".Block": {
              borderColor: "#C7A0DD",
              boxShadow: "none",
            },
            ".AccordionItem": {
              border: "none",
              borderBottom: "1px solid #C7A0DD",
              borderRadius: "0px",
              boxShadow: "none",
            },
            ".AccordionItem:first-child": {
              borderTop: "1px solid #C7A0DD",
            },
            ".AccordionItem--selected": {
              border: "none",
              borderBottom: "1px solid #C7A0DD",
              borderRadius: "0px",
              boxShadow: "none",
            },
            ".Error": {
              color: "#dc2626",
              fontSize: "14px",
            },
          }
        }
      }}
    >
      <PaymentForm />
    </Elements>
  );
}