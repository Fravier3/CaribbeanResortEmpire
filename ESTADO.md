# Caribbean Resort Empire
- Última actualización 2026-12-25 por Codex.
- Objetivo · Juego de gestión de un resort tropical por etapas para móvil y computadora.
- Stack · Vite, JavaScript, Three.js, WebGL 2, Playwright y Node 24.
- Hecho · Once zonas, dos islas, 55 estrellas, personal, navegación automática y manual, PWA y cuatro tipos de encargos activos.
- En progreso · Verificación física de controles, pantalla de inicio y rendimiento móvil.
- Siguiente paso · Probar en iPhone instalado, con bloqueo y reanudación.
- Pendientes · Comprobar Safari físico, Chrome Android y aceleración gráfica de equipos de gama baja.
- Decisiones tomadas · Se planteó separar las fuentes. El usuario eligió explícitamente un repositorio público único. Codex eligió juego local. Tras la observación de que el contador avanzaba sin tareas, la versión 2.0 sustituye los ingresos pasivos por pagos por servicio y propinas.
- Problemas conocidos · El renderizado por software puede ser lento en equipos de gama baja. El progreso queda en el navegador y no se sincroniza entre dispositivos.
- Cómo probar/ejecutar · Sigue README.md. Las pruebas usan contextos de navegador de prueba.
## Historial de cambios
- 2026-12-25 · Versión 2.0. Cámara más próxima e inclinada, fachadas y personajes renovados. Luna introduce las reservas. Se mantienen construcciones, personal y dinero, con abono único de cajas pendientes.
- 2026-12-25 · Primera entrega con guardado, gestión de personal, construcción y publicación automática. Versión 1.1 con proyección local de los modelos cuando WebGL no está disponible.
## Mapa técnico
- Fravier3/CaribbeanResortEmpire, main, GitHub Actions y Pages. Persistencia local carib.resort.v1. Sin cuentas, tablas ni servicios externos en tiempo de juego.
## Errores solucionados
- 2026-12-25 · La primera versión mostraba un aviso en navegadores sin WebGL. Añadida ruta Canvas con proyección ortográfica y caché de los modelos. Se verifica con SOFTWARE=1 node smoke.mjs.
- 2026-12-25 · Palma sobre el camino desplazada. Se redujo el coste de las sombras recalculándolas al construir. La prueba de persistencia originalmente contaba carteles visibles que podían salir del encuadre. Ahora verifica las estrellas al recargar sin red.
## Verificación de 2.0
- [x] Consulta Modern Web Guidance. Animaciones mediante transformaciones, repintado coordinado y pausa en segundo plano. Revisión visual en vertical y horizontal y tableta con Chromium.
- [x] GitHub Actions 51755004723. Recibir a Luna, asignar llave, construir, preparar bebida, modo offline, contratar y mejorar en ambos motores. Actualización y reversión con dos pestañas.
- [x] Pruebas adicionales de limpieza y precisión, migración de saldo, ausencia de ingresos pasivos y penalización de error limitada a la propina. Progresión hasta 55 estrellas comprobada en pruebas de lógica.
- [ ] Pendiente en iPhone y Android físicos.
## Verificación histórica de 1.1
- [x] Referencia GoogleChrome/modern-web-guidance para interacción, movimiento y carga. Controles nativos con CSS por peso y respuesta táctil, sin integrar botones de bibliotecas React.
- [x] npm test comprobó las rutas de las once zonas, progresión hasta 55 estrellas, guardado y límites de cobro.
- [x] smoke.mjs en Chromium con WebGL por software, 390×844, 820×1024 y 844×390. Cobro, bar, recarga sin conexión, contratación, mejora y ajustes. Escenario de prueba avanzado para las mejoras.
- [x] update.mjs completó coordinación de dos pestañas, actualización y reversión local conservando preferencias.
- [x] Build revisado sin mapas ni secretos detectados. Inspección visual del icono y máscara.
- [ ] Pendiente en dispositivos físicos. Sin cuentas ni datos compartidos que requieran autenticación. El trabajo de despliegue depende del éxito del build.
- [x] Inspección visual en vertical con márgenes simulados de 77 y 48 px, horizontal y tableta. Modo Canvas verificado con WebGL desactivado.
- [x] Partida avanzada de prueba en navegador sin WebGL. Tras arrastrar y cambiar el zoom, el personaje construyó el puente, cruzó al club de playa, abrió el gran hotel y regresó a la cabaña.
- [x] Se verificó que un fallo de pruebas bloquea la publicación. La segunda ejecución no llegó al despliegue. La prueba de dos pestañas falló al cruzarse eventos de guardado y bloquearse ambos controles. Se separó el identificador de pestaña activa del guardado de partida. update.mjs pasó localmente y se alternó el control tres veces preservando la primera construcción.
- [x] GitHub Actions 51753354644 confirmó ambos recorridos de navegador y la prueba de dos pestañas, actualización y reversión.
## Última versión estable
- 2026-12-25 · e66a17fc300be8e3d6d347ecd1d6cba61ba09ab4, ejecución 51753354644. Build y deploy correctos. El sitio público cargó index-C6KUjvqJ.js e index-B1D4fMTx.css. Probados el cobro, la construcción del bar y la persistencia de dos estrellas y 11 por segundo después de recargar en un navegador sin WebGL. Versión previa e7edd989839366834f22fb0a3c8f1db54b6b8d04 limitada a WebGL 2.
- 2026-12-25 · Versión 2.0 estable 98291743fc6d3f668be7c965e360e28fd79f3cb4. Actions 51755004723, compilación y publicación correctas. En Pages, una partida anterior conservó dos estrellas, migró el saldo, mostró a Luna y mantuvo $1,166 al acompañarla. Entregar la llave correcta generó $89 con propina, dejando $1,255 y la piscina como siguiente inversión.
