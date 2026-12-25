# Caribbean Resort Empire

Juego 3D en español inspirado en Puerto Rico. [Jugar en GitHub Pages](https://fravier3.github.io/CaribbeanResortEmpire/).

Toca «Recibe a Luna», acompáñala a la cabaña y elige la llave que coincide con su reserva. Con el primer pago puedes abrir el bar de cocos. Sigue el botón amarillo para caminar automáticamente o arrastra sobre la arena. En computadora también sirven WASD y las flechas.

Las once zonas ofrecen encargos de recepción, cocina, limpieza y precisión. Solo cobras al completar un servicio. Acertar a la primera suma un 25 % de propina. Usa el mapa para subir niveles y contratar personal que aumenta el pago. El objetivo es conseguir 55 estrellas.

El progreso se guarda en el navegador. Al pasar de la primera versión se mantienen los negocios y se abonan los cobros pendientes una sola vez. La aplicación usa WebGL 2 o rasterización local en Canvas, se puede instalar y funciona sin conexión tras la primera carga completa.

## Desarrollo
Usa Node 24 y ejecuta `npm ci`, `npm test`, `npm run dev` o `npm run build`. Para las pruebas de integración instala Chromium de Playwright e inicia `npx vite preview --host 127.0.0.1 --port 4179 --base=/CaribbeanResortEmpire/`. Ejecuta `node smoke.mjs` y `node update.mjs` en serie. La segunda prueba sustituye y restaura el service worker de prueba en dist.

## Publicación
El flujo de GitHub Actions en main comprueba la lógica, la compilación, los recorridos táctiles y la transición entre versiones antes de desplegar exclusivamente dist en Pages. Para revertir, restaura el commit estable anterior y repite el flujo. Las licencias de Three.js y las fuentes están en public.
