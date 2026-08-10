/* Service worker exclusivo de notificações push (não faz cache de páginas). */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let dados = {};
  try {
    dados = event.data ? event.data.json() : {};
  } catch {
    dados = { title: "Ofertas da Hora", body: event.data ? event.data.text() : "" };
  }

  const titulo = dados.title || "Ofertas da Hora";
  event.waitUntil(
    self.registration.showNotification(titulo, {
      body: dados.body || "",
      icon: dados.icon || "/favicon.png",
      badge: "/favicon.png",
      image: dados.image || undefined,
      tag: dados.tag || undefined,
      data: { url: dados.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const destino = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    (async () => {
      const janelas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const janela of janelas) {
        if (janela.url === destino && "focus" in janela) return janela.focus();
      }
      return self.clients.openWindow(destino);
    })(),
  );
});
