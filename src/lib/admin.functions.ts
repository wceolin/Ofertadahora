import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** E-mail do administrador principal (dono do sistema). */
const DONO = "ceolin.well@gmail.com";

/**
 * Concede o papel de administrador ao dono do sistema no primeiro acesso.
 * O e-mail vem do token validado no servidor — nunca do cliente.
 */
export const garantirAdminPrincipal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = String(context.claims.email ?? "").toLowerCase();
    if (email !== DONO) return { admin: false };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: context.userId, role: "admin" }, { onConflict: "user_id,role" });
    return { admin: true };
  });

const papelSchema = z.object({
  email: z.string().trim().email().max(255),
  admin: z.boolean(),
});

/** Somente um administrador pode conceder ou remover permissões de outros usuários. */
export const definirPapelAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => papelSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Acesso negado");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: lista, error } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
    if (error) throw error;

    const alvo = lista.users.find(
      (u) => (u.email ?? "").toLowerCase() === data.email.toLowerCase(),
    );
    if (!alvo) throw new Error("Usuário não encontrado. Peça para ele criar a conta primeiro.");
    if (!data.admin && alvo.email?.toLowerCase() === DONO) {
      throw new Error("O administrador principal não pode perder o acesso.");
    }

    if (data.admin) {
      await supabaseAdmin
        .from("user_roles")
        .upsert({ user_id: alvo.id, role: "admin" }, { onConflict: "user_id,role" });
    } else {
      await supabaseAdmin.from("user_roles").delete().eq("user_id", alvo.id).eq("role", "admin");
    }

    return { ok: true };
  });

/** Lista os administradores atuais (apenas para administradores). */
export const listarAdmins = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Acesso negado");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: papeis } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");
    const { data: lista } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });

    const ids = new Set((papeis ?? []).map((p) => p.user_id));
    return (lista?.users ?? [])
      .filter((u) => ids.has(u.id))
      .map((u) => ({ id: u.id, email: u.email ?? "" }));
  });
