"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRequireLogin } from "@/hooks/useRequireLogin";
import { getMyOrders } from "@/services/orders";
import { getMyProfile, updateMyProfile, uploadMyPhoto } from "@/services/users";
import { ApiError } from "@/services/http";
import KoraIcon from "@/components/Icons/KoraIcon";
import LoadingSpinner from "@/components/LoadingSpinner";
import OrderCard from "@/components/Orders/OrderCard";
import type { Order } from "@/types/order";
import styles from "@/styles/buttons.module.css";

type ProfileForm = { name: string; username: string; email: string };

export default function ProfilePage() {
  const { ready, logout, updateUser } = useRequireLogin();

  const [photo, setPhoto] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileForm>({ name: "", username: "", email: "" });
  const [saved, setSaved] = useState<ProfileForm>(form);
  const [editing, setEditing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    getMyProfile()
      .then((profile) => {
        const data = { name: profile.name, username: profile.username, email: profile.email };
        setForm(data);
        setSaved(data);
        setPhoto(profile.photoUrl);
      })
      .catch(console.error);
    getMyOrders()
      .then((list) => setOrders(list.filter((o) => o.status !== "DELIVERED")))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));
  }, [ready]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const profile = await uploadMyPhoto(file); // la foto se guarda en Odoo
      setPhoto(profile.photoUrl);
      updateUser({ photoUrl: profile.photoUrl ?? "" });
    } catch (error) {
      setSaveError(error instanceof ApiError ? error.message : "Error subiendo la imagen");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const profile = await updateMyProfile(form);
      const data = { name: profile.name, username: profile.username, email: profile.email };
      setForm(data);
      setSaved(data);
      updateUser(data);
      setSaveSuccess(true);
      setEditing(false);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      setSaveError(error instanceof ApiError && error.status === 409 ? error.message : "Error guardando los datos");
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setForm(saved);
    setEditing(false);
    setSaveError(null);
  };

  if (!ready) return <LoadingSpinner />;

  return (
    <div className="min-h-screen w-full bg-[#f5f5f5] text-black" style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}>

      {/* HEADER */}
      <div className="w-full bg-white border-b border-gray-200 px-4 sm:px-8 md:px-16 py-6 sm:py-8 flex items-center gap-4 sm:gap-6">
        <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 rounded-full overflow-hidden border-2 border-[#CDB4DB] flex items-center justify-center bg-gray-100 relative shrink-0">
          {photo
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={photo} className="w-full h-full object-cover" alt="avatar" />
            : <span className="text-3xl sm:text-4xl"></span>
          }
          {editing && (
            <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white text-xs cursor-pointer font-semibold tracking-wider">
              CAMBIAR
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
          )}
        </div>
        <div>
          <p className="text-[10px] sm:text-xs text-gray-400 tracking-widest uppercase mb-1">Mi cuenta</p>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">{form.username || "usuario"}</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{form.email}</p>
        </div>
      </div>

      {/* CONTENIDO */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-10 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_420px] gap-8">

        {/* PEDIDOS — columna izquierda */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-gray-500">Pedidos en curso</h2>
              {orders.length > 0 && <p className="text-xs text-gray-400 mt-1">Se mostrarán hasta que sean entregados</p>}
            </div>
            <Link href="/pedidos" className="text-sm font-bold tracking-widest uppercase text-[#CDB4DB] hover:text-[#a66fc6] transition-colors whitespace-nowrap">
              Todos los pedidos →
            </Link>
          </div>

          {ordersLoading ? (
            <div className="flex items-center gap-3 py-10">
              <div className="w-5 h-5 border-2 border-[#CDB4DB] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-400">Cargando pedidos...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-12 flex flex-col items-center gap-4 text-center">
              <div className="w-20 h-20 opacity-20"><KoraIcon className="w-full h-full" /></div>
              <p className="text-base text-gray-400 tracking-wide">No tienes pedidos en curso</p>
              <p className="text-sm text-gray-300">Los pedidos entregados los encontrarás en "Todos los pedidos"</p>
              <Link href="/search" className={`mt-2 px-8 py-3 text-sm font-bold tracking-widest uppercase rounded ${styles.btnBasic}`}>
                Explorar tienda
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {orders.map((order) => <OrderCard key={order.id} order={order} />)}
            </div>
          )}
        </div>

        {/* SIDEBAR DERECHA */}
        <div className="flex flex-col gap-5">
          <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-7">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-gray-500">Datos personales</h2>
              {saveSuccess && <span className="text-sm text-green-500 font-semibold">Guardado</span>}
            </div>
            <div className="flex flex-col gap-5">
              <div>
                <label className="text-xs font-bold tracking-[0.15em] uppercase text-gray-400 block mb-1.5">Nombre de usuario</label>
                <input name="username" value={form.username} onChange={handleChange} disabled={!editing} placeholder="kora_user123"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-black bg-[#fafafa] disabled:opacity-60 focus:outline-none focus:border-[#CDB4DB] transition-colors" />
              </div>
              <div>
                <label className="text-xs font-bold tracking-[0.15em] uppercase text-gray-400 block mb-1.5">Nombre real</label>
                <input name="name" value={form.name} onChange={handleChange} disabled={!editing}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-black bg-[#fafafa] disabled:opacity-60 focus:outline-none focus:border-[#CDB4DB] transition-colors" />
              </div>
              <div>
                <label className="text-xs font-bold tracking-[0.15em] uppercase text-gray-400 block mb-1.5">Correo electrónico</label>
                <input name="email" value={form.email} onChange={handleChange} disabled={!editing}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-black bg-[#fafafa] disabled:opacity-60 focus:outline-none focus:border-[#CDB4DB] transition-colors" />
              </div>
            </div>
            {saveError && <p className="text-red-500 text-sm mt-3">{saveError}</p>}
            <div className="mt-6 flex flex-col gap-3">
              {!editing ? (
                <button onClick={() => setEditing(true)} className={`w-full py-3 text-sm font-bold tracking-widest uppercase rounded-lg ${styles.btnBasic}`}>
                  Editar datos
                </button>
              ) : (
                <div className="flex gap-3">
                  <button onClick={cancelEdit} className={`w-full py-3 text-sm font-bold tracking-widest uppercase rounded-lg ${styles.btnExternal}`}>
                    Cancelar
                  </button>
                  <button onClick={handleSave} disabled={saving} className={`w-full py-3 text-sm font-bold tracking-widest uppercase rounded-lg disabled:opacity-50 ${styles.btnBasic}`}>
                    {saving ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-7">
            <h2 className="text-sm font-bold tracking-[0.2em] uppercase text-gray-500 mb-5">Seguridad</h2>
            <Link href="/change-password" className={`block text-center w-full py-3 text-sm font-bold tracking-widest uppercase rounded-lg ${styles.btnExternal}`}>
              Cambiar contraseña →
            </Link>
          </div>

          <button onClick={logout} className="w-full py-3.5 border border-red-200 rounded-xl text-sm font-bold tracking-widest uppercase text-red-400 hover:bg-red-50 hover:border-red-300 transition-colors">
            Cerrar sesión
          </button>
        </div>

      </div>
    </div>
  );
}