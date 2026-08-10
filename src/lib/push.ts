import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Chave pública VAPID (é pública por definição — o par privado fica no servidor). */
export const VAPID_PUBLIC_KEY =
  "BBbmCHV8uF-WbJ9cvbXgN3uY-_kNr06ZerQ9-b6lCimvAbANWFgCBTVuM-gH4xcW1zj8KG6xrfDcNVJbL5Yp5a4";

function base64UrlParaUint8(base64: string) {
  const preenchido = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const normal = preenchido.replace(/-/g, "+").replace(/_/g, "/");
  const bruto = atob(normal);
  return Uint8Array.from(bruto, (c) => c.charCodeAt(0));
}

function bufferParaBase64(buffer: ArrayBuffer | null) {
  if (!buffer) return "";
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

export function suportaPush() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

async function registrarWorker() {
  return navigator.serviceWorker.register("/push-sw.js", { scope: "/" });
}

/** Pede permissão, cria a inscrição no navegador e guarda no banco. */
export async function ativarNotificacoes() {
  if (!suportaPush()) throw new Error("Seu navegador não suporta notificações.");

  const permissao = await Notification.requestPermission();
  if (permissao !== "granted") throw new Error("Permissão de notificações negada.");

  const registro = await registrarWorker();
  await navigator.serviceWorker.ready;

  const existente = await registro.pushManager.getSubscription();
  const inscricao =
    existente ??
    (await registro.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64UrlParaUint8(VAPID_PUBLIC_KEY),
    }));

  const json = inscricao.toJSON();
  const { error } = await supabase.rpc("salvar_push_subscription", {
    _endpoint: inscricao.endpoint,
    _p256dh: json.keys?.p256dh ?? bufferParaBase64(inscricao.getKey("p256dh")),
    _auth: json.keys?.auth ?? bufferParaBase64(inscricao.getKey("auth")),
    _user_agent: navigator.userAgent.slice(0, 300),
  });
  if (error) throw error;
}

/** Remove a inscrição do navegador e do banco. */
export async function desativarNotificacoes() {
  if (!suportaPush()) return;
  const registro = await navigator.serviceWorker.getRegistration("/push-sw.js");
  const inscricao = await registro?.pushManager.getSubscription();
  if (!inscricao) return;
  await supabase.rpc("remover_push_subscription", { _endpoint: inscricao.endpoint });
  await inscricao.unsubscribe();
}

/** Estado atual das notificações neste dispositivo. */
export function useNotificacoes() {
  const [ativo, setAtivo] = useState(false);
  const [disponivel, setDisponivel] = useState(false);

  useEffect(() => {
    if (!suportaPush()) return;
    setDisponivel(true);
    navigator.serviceWorker
      .getRegistration("/push-sw.js")
      .then((r) => r?.pushManager.getSubscription())
      .then((s) => setAtivo(Boolean(s) && Notification.permission === "granted"))
      .catch(() => {});
  }, []);

  return {
    disponivel,
    ativo,
    alternar: async () => {
      if (ativo) {
        await desativarNotificacoes();
        setAtivo(false);
      } else {
        await ativarNotificacoes();
        setAtivo(true);
      }
    },
  };
}
