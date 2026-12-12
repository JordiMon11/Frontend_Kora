"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRequireLogin } from "@/hooks/useRequireLogin";
import { getMyOrders } from "@/services/orders";
import KoraIcon from "@/components/Icons/KoraIcon";
import LoadingSpinner from "@/components/LoadingSpinner";
import OrderCard from "@/components/Orders/OrderCard";
import type { Order } from "@/types/order";
import styles from "@/styles/buttons.module.css";

/** "Mis pedidos": todos los pedidos pagados del cliente, con filtro por año. */
export default function OrdersPage() {
  const { ready } = useRequireLogin();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState<number | "all">("all");

  useEffect(() => {
    if (!ready) return;
    getMyOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [ready]);

  const years = useMemo(
    () => [...new Set(orders.map((o) => new Date(o.date).getFullYear()))].sort((a, b) => b - a),
    [orders],
  );
  const visible = year === "all" ? orders : orders.filter((o) => new Date(o.date).getFullYear() === year);

  if (!ready || loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen w-full bg-[#f5f5f5] text-black">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 md:px-10 py-8 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs text-gray-400 tracking-widest uppercase mb-1">Mi cuenta</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Mis pedidos</h1>
          </div>
          {years.length > 1 && (
            <select
              value={year}
              onChange={(e) => setYear(e.target.value === "all" ? "all" : Number(e.target.value))}
              className="border border-gray-200 rounded-lg px-4 py-2 text-sm bg-white focus:outline-none focus:border-[#CDB4DB]"
              aria-label="Filtrar por año"
            >
              <option value="all">Todos los años</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          )}
        </div>

        {visible.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 flex flex-col items-center gap-4 text-center">
            <div className="w-20 h-20 opacity-20"><KoraIcon className="w-full h-full" /></div>
            <p className="text-base text-gray-400 tracking-wide">Todavía no tienes pedidos</p>
            <Link href="/search" className={`mt-2 px-8 py-3 text-sm font-bold tracking-widest uppercase rounded ${styles.btnBasic}`}>
              Explorar tienda
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visible.map((order) => <OrderCard key={order.id} order={order} />)}
          </div>
        )}

        <Link href="/profile" className="mt-8 inline-block text-xs text-gray-400 hover:text-gray-600 tracking-widest uppercase">
          ← Volver al perfil
        </Link>
      </div>
    </div>
  );
}
