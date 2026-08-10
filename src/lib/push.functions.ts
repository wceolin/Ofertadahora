import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const schema = z.object({
  titulo: z.string().trim().min(1).max(120),
  corpo: z.string().trim().max(300).default(""),
  url: z.string().trim().max(2000).default("/"),
  imagem: z.string().trim().max(2000).optional(),
});

/** Envia uma notificação push para todos os dispositivos inscritos (apenas administradores). */
export const enviarNotificacaoPush = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Acesso negado");

    const vapid = {
      subject: process.env["VAPID_SUBJECT"] ?? "mailto:contato@ofertasdahora.app",
      publicKey: process.env["VAPID_PUBLIC_KEY"],
      privateKey: process.env["VAPID_PRIVATE_KEY"],
    };
    if (!vapid.publicKey || !vapid.privateKey) throw new Error("Chaves de notificação ausentes.");

    const { buildPushPayload } = await import("@block65/webcrypto-web-push");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: inscricoes, error } = await supabaseAdmin
      .from("push_subscriptions")
      .select("endpoint, p256dh, auth");
    if (error) throw error;
    if (!inscricoes?.length) return { enviados: 0, removidos: 0, total: 0 };

    const mensagem = {
      data: {
        title: data.titulo,
        body: data.corpo,
        url: data.url || "/",
        ...(data.imagem ? { image: data.imagem } : {}),
      },
      options: { ttl: 60 * 60 * 12 },
    } as const;

    let enviados = 0;
    const expirados: string[] = [];

    await Promise.all(
      inscricoes.map(async (i) => {
        const inscricao = {
          endpoint: i.endpoint,
          expirationTime: null,
          keys: { p256dh: i.p256dh, auth: i.auth },
        };
        try {
          const payload = await buildPushPayload(mensagem, inscricao, vapid);
          const resposta = await fetch(i.endpoint, {
            method: payload.method,
            headers: payload.headers as Record<string, string>,
            body: new Uint8Array(payload.body).slice().buffer as ArrayBuffer,
          });
          if (resposta.ok) enviados += 1;
          else if (resposta.status === 404 || resposta.status === 410) expirados.push(i.endpoint);
        } catch {
          /* falha em um dispositivo não interrompe os demais */
        }
      }),
    );

    if (expirados.length) {
      await supabaseAdmin.from("push_subscriptions").delete().in("endpoint", expirados);
    }

    return { enviados, removidos: expirados.length, total: inscricoes.length };
  });
