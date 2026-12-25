# Caribbean Resort Empire

Juego 3D en español inspirado en Puerto Rico. [Jugar en GitHub Pages](https://fravier3.github.io/CaribbeanResortEmpire/).

Empieza cobrando en la cabaña y abre el bar de cocos. Los círculos verdes son cajas y los amarillos permiten construir. Arrastra en la playa o usa WASD y las flechas. Toca una etiqueta o la misión inferior para caminar automáticamente. El mapa permite visitar y gestionar cada negocio. Lleva las once zonas al nivel cinco para conseguir las 55 estrellas.

Usa WebGL 2 cuando está disponible y rasterización local en Canvas como alternativa. El progreso se guarda en este navegador. Los negocios sin personal acumulan un máximo de 90 segundos de ventas. Los empleados depositan los ingresos directamente. Al regresar se acredita un 12 % de la producción durante un máximo de cuatro horas. Puedes instalar el juego desde el navegador y usarlo sin conexión después de la primera carga completa.

## Desarrollo
Usa Node 24 y ejecuta `npm ci`, `npm test`, `npm run dev` o `npm run build`. Para las pruebas de integración instala Chromium de Playwright e inicia `npx vite preview --host 127.0.0.1 --port 4179 --base=/CaribbeanResortEmpire/`. Ejecuta `node smoke.mjs` y `node update.mjs` en serie. La segunda prueba sustituye y restaura el service worker de prueba en dist.

## Publicación
El flujo de GitHub Actions en main comprueba la lógica, la compilación, los recorridos táctiles y la transición entre versiones antes de desplegar exclusivamente dist en Pages. Para revertir, restaura el commit estable anterior y repite el flujo. Las licencias de Three.js y las fuentes están en public.
