# Fases de Implementación — CozyNotes

Este documento detalla el plan paso a paso para construir **CozyNotes** de forma ordenada, módulo a módulo, replicando la estética *cozy* y la riqueza funcional de la imagen de referencia, pero personalizada con **dos cobayas** en lugar del gato.

> **Regla obligatoria de trabajo:**  
> **Al finalizar cada fase, el desarrollo se detiene y espera tu revisión y aprobación explícita antes de comenzar la siguiente fase.**  
> En cada punto de revisión podrás probar visualmente el resultado, pedir ajustes de diseño o funcionalidad y confirmar el paso a la fase siguiente.

---

## Fase 0: Inicialización del proyecto y base técnica
- Crear el proyecto con **Vite + React + JavaScript**.
- Instalar y configurar **Tailwind CSS**.
- Configurar el cliente de **Supabase** y la estructura de variables de entorno (`.env.example` / `.env.local`).
- Configurar la base de **PWA** con `vite-plugin-pwa` (manifiesto inicial y Service Worker) y la ruta `base` en `vite.config.js` preparada para **GitHub Pages**.
- Crear el workflow inicial de **GitHub Actions** (`.github/workflows/deploy.yml`) para el despliegue automático en **GitHub Pages**.
- Crear la estructura base de carpetas (`src/components`, `src/modules`, `src/assets`, `supabase/migrations`).
- **Punto de revisión:** Verificar que el proyecto arranca en local, compila sin errores y conecta correctamente con Supabase. *(Esperar aprobación para continuar).*

---

## Fase 1: Estilo visual *Cozy*, Sistema de Diseño e Ilustraciones (con dos cobayas)
- Definir la paleta de colores *cozy* en Tailwind (verde salvia, crema papel, rosa pastel, marrón cálido, amarillo suave) y tipografías (título retro/pixel + fuente redondeada legible).
- **Generar la ilustración de fondo principal**: Muy similar a la de la imagen de referencia (escritorio cálido de madera, estantería con libros, plantas colgantes, lámpara cálida, ventana con vista al atardecer/noche, cojín de cuadros verde), **sustituyendo al gato por dos cobayas adorables** acurrucadas/descansando.
- **Generar ilustraciones secundarias con las dos cobayas**:
  - Mini-ilustración de las dos cobayas asomándose dentro del reloj digital estilo monitor retro.
  - Ilustraciones pequeñas para estados vacíos (*empty states*), detalles florales y el icono de la app (PWA) para Windows y Android.
- Crear la librería de componentes visuales base:
  - `CozyWindow` (ventanita con barra superior de color pastel, icono y botones decorativos).
  - `CozyCard`, `CozyButton`, `CozyBadge`, `CozyModal`.
  - Página temporal de muestra (*Styleguide*) para previsualizar el fondo, colores, fuentes y componentes.
- **Punto de revisión:** Revisar la ilustración de fondo con las dos cobayas, los sprites/iconos y la estética general. Ajustar colores o dibujos si hace falta antes de programar los módulos. *(Esperar aprobación para continuar).*

---

## Fase 2: Autenticación, Layout Principal (*Home Dashboard*) y Responsive
- Implementar pantalla de acceso privado con **Supabase Auth** (estilizada con la temática *cozy*).
- Construir la estructura del **Home Dashboard**:
  - Fondo ilustrado con las dos cobayas adaptado a escritorio (Windows 10/11) y móvil (Google Pixel).
  - Cabecera superior (*CozyNotes*, subtítulo motivacional y fecha actual).
  - **Widget de Reloj Monitor Retro** con hora/fecha en tiempo real, las dos cobayas y globo de saludo personalizado (ej. *"¡Buenas tardes, [Nombre]!"*).
  - **Widget de Frase del Día** editable/rotativa.
  - **Cuadrícula central de iconos** para acceder a los 16 módulos (habilitando cada icono conforme se implemente su fase).
  - **Dock inferior de navegación** (`Home`, `Calendar`, `My Day`, `Explore`, `Settings`).
- Verificar adaptación *responsive* tanto en pantalla de escritorio como en tamaño móvil (Pixel).
- **Punto de revisión:** Probar el login, la navegación principal y el aspecto del Dashboard en PC y vista móvil. *(Esperar aprobación para continuar).*

---

## Fase 3: Módulo *Quick Notes* (Notas Rápidas) y *Countdown* (Cuenta Atrás)
- Crear tablas en Supabase (`quick_notes`, `countdowns`) con políticas RLS.
- Implementar **Widget + Vista de Quick Notes**: crear, editar, fijar notas (*Pinned*) y eliminar notas rápidas.
- Implementar **Widget + Vista de Countdown**: configurar eventos futuros con fecha, título, icono/color y cálculo automático de días restantes.
- Integrar ambos widgets en el *Home Dashboard*.
- **Punto de revisión:** Verificar creación, edición, fijado y sincronización en Supabase de notas rápidas y cuentas atrás. *(Esperar aprobación para continuar).*

---

## Fase 4: Módulo *My Day* (Mi Día / Tareas de Hoy)
- Crear tabla en Supabase (`tasks`) con soporte para fecha, estado completado, prioridad y categoría.
- Implementar la vista completa **My Day**: añadir tareas para hoy, marcar/desmarcar, editar, reordenar o mover a otro día y ver progreso diario.
- Conectar el **Widget *Today's Tasks*** en el *Home Dashboard* (contador `completadas / total`, acceso rápido `+` y botón `View All`).
- **Punto de revisión:** Probar flujo diario de tareas en escritorio y móvil, y validar el resumen en el Home. *(Esperar aprobación para continuar).*

---

## Fase 5: Módulo *Habit Tracker* (Seguimiento de Hábitos)
- Crear tablas en Supabase (`habits`, `habit_logs`) con RLS.
- Implementar la vista completa **Habit Tracker**: crear hábitos con icono/color, marcar cumplimiento diario, consultar rachas (*streaks*) y vista de calendario mensual por hábito.
- Conectar el **Widget *Daily Habits*** en el *Home Dashboard* con checkboxes interactivos y contador diario.
- **Punto de revisión:** Probar creación de hábitos, marcado diario desde el Home y cálculo de rachas. *(Esperar aprobación para continuar).*

---

## Fase 6: Módulo *My Calendar* (Calendario)
- Crear tabla en Supabase (`calendar_events`) con título, fecha/hora, color y notas.
- Implementar la vista completa **My Calendar**: vista mensual interactiva, detalle del día seleccionado (mostrando eventos + tareas de *My Day* de esa fecha) y creación rápida de eventos.
- Conectar el **Widget de Calendario Mensual** en el *Home Dashboard* con selección de día y vista previa de lo planificado.
- **Punto de revisión:** Verificar navegación entre meses, creación de eventos y sincronización con tareas. *(Esperar aprobación para continuar).*

---

## Fase 7: Módulo *My Week* (Mi Semana)
- Construir la vista semanal (**My Week**) conectada directamente a las tareas (`tasks`) y eventos (`calendar_events`) de los 7 días de la semana.
- Permitir arrastrar o mover tareas entre días de la semana, añadir foco/prioridad semanal y notas de la semana.
- **Punto de revisión:** Probar planificación semanal en Windows y en vista deslizable/vertical en el Pixel. *(Esperar aprobación para continuar).*

---

## Fase 8: Módulo *Goals* (Objetivos del Año)
- Crear tablas en Supabase (`goals`, `goal_milestones`) con categoría, año, fecha objetivo y progreso.
- Implementar la vista completa **Goals**: crear objetivos, desglosarlos en subtareas/hitos con barra de progreso automática y filtrar por estado.
- Conectar el **Widget *Your Goals*** en el *Home Dashboard*.
- **Punto de revisión:** Verificar gestión de objetivos, progreso por hitos y visualización en el Home. *(Esperar aprobación para continuar).*

---

## Fase 9: Módulo *My Journal* (Mi Diario)
- Crear tabla en Supabase (`journal_entries`) con fecha, título, contenido, estado de ánimo y etiquetas.
- Implementar la vista **My Journal**: editor acogedor tipo libreta de papel, selector de fecha, historial de entradas y buscador por texto o etiqueta.
- **Punto de revisión:** Probar escritura, edición y búsqueda de entradas del diario. *(Esperar aprobación para continuar).*

---

## Fase 10: Módulo *Wellness* (Bienestar)
- Crear tabla en Supabase (`wellness_logs`) para registro diario de vasos de agua, horas de sueño, estado de ánimo, nivel de energía y notas de autocuidado.
- Implementar la vista **Wellness** con controles visuales rápidos (ej. vasos de agua interactivos, iconos de ánimo) y resumen semanal.
- **Punto de revisión:** Verificar registro diario de bienestar y visualización de tendencias. *(Esperar aprobación para continuar).*

---

## Fase 11: Módulo *My Finances* (Mis Finanzas)
- Crear tablas en Supabase (`finance_transactions`, `finance_budgets`) con RLS.
- Implementar la vista **My Finances** con enfoque *soft/cozy*: registro de ingresos y gastos por categoría, presupuestos mensuales suaves, balance del mes y resumen visual por categorías.
- **Punto de revisión:** Probar alta de movimientos, cálculo de balance mensual y gráficas. *(Esperar aprobación para continuar).*

---

## Fase 12: Módulo *Study Space* (Espacio de Estudio / Enfoque)
- Crear tabla en Supabase (`study_sessions`) para registrar bloques de estudio y temas.
- Implementar **Study Space**: temporizador Pomodoro *cozy* (configurable: enfoque / descanso corto / descanso largo), lista de tareas de estudio de la sesión y registro histórico de tiempo enfocado.
- **Punto de revisión:** Probar temporizador, registro de sesiones completadas y experiencia en PC y móvil. *(Esperar aprobación para continuar).*

---

## Fase 13: Módulo *Reading Nook* (Rincón de Lectura)
- Crear tabla en Supabase (`books`) con título, autor, estado (*Por leer*, *Leyendo*, *Leído*), páginas actuales/totales, puntuación con estrellas y reseña personal.
- Implementar la vista **Reading Nook** con estética de estantería, barra de progreso de lectura y filtro por estado.
- **Punto de revisión:** Probar gestión de libros, actualización de páginas leídas y reseñas. *(Esperar aprobación para continuar).*

---

## Fase 14: Módulo *Meal Planner* (Planificador de Comidas)
- Crear tablas en Supabase (`meal_plans`, `shopping_list_items`) con RLS.
- Implementar **Meal Planner**: cuadrícula semanal (desayuno, comida, cena, snacks) + lista de la compra interactiva integrada.
- **Punto de revisión:** Probar planificación de menú semanal y marcado de la lista de la compra desde el móvil (Pixel). *(Esperar aprobación para continuar).*

---

## Fase 15: Módulo *Memories* (Recuerdos)
- Configurar bucket privado en **Supabase Storage** con políticas de acceso para el usuario.
- Crear tabla en Supabase (`memories`) con fecha, título, descripción, foto y etiqueta.
- Implementar la vista **Memories**: galería estilo álbum *polaroid* / scrapbook, subida de fotos (con compresión ligera para móvil) y vista en detalle.
- **Punto de revisión:** Probar subida de imágenes desde Windows y Pixel, visualización y borrado seguro. *(Esperar aprobación para continuar).*

---

## Fase 16: Módulo *Challenges* (Retos)
- Crear tablas en Supabase (`challenges`, `challenge_days`) con duración (7, 14, 21, 30 días o personalizada).
- Implementar **Challenges**: creación de retos personales, cuadrícula visual de casillas diarias para marcar progreso y celebración visual al completarlo.
- **Punto de revisión:** Probar creación de un reto y marcado de progreso diario. *(Esperar aprobación para continuar).*

---

## Fase 17: Módulo *Wishlist* (Lista de Deseos)
- Crear tabla en Supabase (`wishlist_items`) con nombre, enlace, precio aproximado, categoría, prioridad y estado (*Pendiente* / *Conseguido*).
- Implementar la vista **Wishlist** con tarjetas visuales, enlaces clicables y filtro por prioridad o estado.
- **Punto de revisión:** Probar añadir deseos, abrir enlaces y marcar artículos como conseguidos. *(Esperar aprobación para continuar).*

---

## Fase 18: Módulo *Year in Review* (Resumen del Año)
- Construir vista de agregación que recopile datos reales de Supabase del año seleccionado:
  - Total de tareas completadas, mejores rachas de hábitos, objetivos cumplidos, libros leídos, días registrados en el diario y selección de recuerdos destacados.
- Permitir añadir reflexiones personales del año (*Lo mejor del año*, *Aprendizajes*, *Gratitud*).
- **Punto de revisión:** Verificar que las métricas agregadas coinciden con los datos reales y que la presentación visual es clara y emotiva. *(Esperar aprobación para continuar).*

---

## Fase 19: Módulo *Settings* (Ajustes y Personalización)
- Crear tabla en Supabase (`user_settings`) para preferencias personales:
  - Nombre para el saludo del reloj y subtítulo del planner.
  - Gestión de frases motivacionales personalizadas.
  - Selección del tema/tono *cozy* o visibilidad de widgets en el Home.
  - Exportación completa de datos en formato JSON (copia de seguridad personal).
  - Cierre de sesión y gestión de cuenta.
- **Punto de revisión:** Probar cambio de nombre/frases, reflejo inmediato en el Home y descarga de copia de seguridad JSON. *(Esperar aprobación para continuar).*

---

## Fase 20: Optimización PWA, Pruebas Finales y Despliegue
- Revisar iconos finales de la PWA (con las cobayas), pantalla de carga (*splash screen*) y comportamiento offline básico.
- Realizar pruebas exhaustivas de diseño *responsive* y rendimiento en:
  - **Windows 10/11** (instalada como app desde Edge/Chrome).
  - **Android (Google Pixel)** (instalada en pantalla de inicio desde Chrome).
- Desplegar en producción en **GitHub Pages** (vía GitHub Actions con HTTPS y variables de Supabase configuradas en GitHub Secrets) y verificar sincronización real entre ambos dispositivos.
- **Punto de revisión final:** Validación completa en ambos dispositivos y cierre del proyecto. *(Entrega final).*
