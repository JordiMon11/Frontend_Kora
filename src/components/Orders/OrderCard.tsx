import Link from "next/link";
import KoraIcon from "@/components/Icons/KoraIcon";
import { imageUrl } from "@/lib/images";
import {
  deliveryProgress, formatDate, ORDER_STATUS_COLOR, ORDER_STATUS_LABEL, ORDER_STEPS, orderStepIndex,
} from "@/config/orders";
import type { Order } from "@/types/order";

/** Tarjeta de un pedido con su estado y la entrega estimada (perfil y "Mis pedidos"). */
export default function OrderCard({ order }: { order: Order }) {
  const stepIndex = orderStepIndex(order.status);
  const firstImage = order.items?.[0]?.productImage;
  const { daysLeft, percent } = deliveryProgress(order);

  return (
    <Link
      href={`/pedidos/${order.id}`}
      className="w-full bg-white border border-gray-200 rounded-2xl p-6 hover:border-[#CDB4DB] hover:shadow-lg transition-all duration-200 text-left flex flex-col gap-5"
    >
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-xl bg-[#f0eaf5] flex items-center justify-center shrink-0 overflow-hidden">
          {firstImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl(firstImage, { width: 200, height: 250 })} alt="Producto" className="w-full h-full object-contain" />
          ) : (
            <div className="w-10 h-10 opacity-20"><KoraIcon className="w-full h-full" /></div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 tracking-widest uppercase mb-0.5">Pedido</p>
          <p className="text-2xl font-bold text-black">{order.reference}</p>
          <p className="text-xs text-gray-400 mt-1">{formatDate(order.date)}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xl font-bold text-black">{order.total.toFixed(2)} €</p>
          <p className="text-sm font-semibold mt-1" style={{ color: ORDER_STATUS_COLOR[order.status] }}>
            {ORDER_STATUS_LABEL[order.status]}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {ORDER_STEPS.map((step, i) => (
          <div key={step} className="flex-1 flex flex-col items-center gap-1">
            <div className={`h-1.5 w-full rounded-full ${i <= stepIndex ? "bg-[#CDB4DB]" : "bg-gray-100"}`} />
            <span className={`text-[10px] font-medium ${i <= stepIndex ? "text-[#CDB4DB]" : "text-gray-300"}`}>
              {ORDER_STATUS_LABEL[step]}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold tracking-widest uppercase text-gray-400">
            {order.status === "DELIVERED" ? "Entregado" : "Entrega estimada"}
          </span>
          <span className="text-xs font-bold text-gray-500">
            {daysLeft === 0 ? "Hoy" : `${daysLeft} día${daysLeft !== 1 ? "s" : ""}`}
          </span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${percent}%`, background: "linear-gradient(90deg, #CDB4DB, #a66fc6)" }}
          />
        </div>
      </div>
    </Link>
  );
}
