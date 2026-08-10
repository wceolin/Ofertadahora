import { useCallback, useEffect, useState } from "react";

const KEY = "afiliados:tema";

export function useTema() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    // Tema claro é o padrão no primeiro acesso.
    const inicial = window.localStorage.getItem(KEY) === "dark";
    setDark(inicial);
    document.documentElement.classList.toggle("dark", inicial);
  }, []);

  const alternar = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      window.localStorage.setItem(KEY, next ? "dark" : "light");
      return next;
    });
  }, []);

  return { dark, alternar };
}
