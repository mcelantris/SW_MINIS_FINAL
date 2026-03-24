# 🏗️ Architecture & Business Logic Decisions

Este documento detalla los principios de diseño y las decisiones clave de la arquitectura elegida para este proyecto.

## 1. Patrón Arquitectónico Principal (Server-Side First)

*   **Next.js App Router (14+):** Hemos optado por una arquitectura de renderizado híbrido Server/Client, donde Next.js y React Server Components (RSC) llevarán el peso pesado.
*   **Server Actions vs. API REST:** Históricamente las Single Page Apps (SPAs) se basaban en APIs REST para el CRUD. Aquí, eliminamos esa capa intermedia para todo lo relacionado con operaciones internas (crear draft, añadir miniatura, editar stats custom, borrar usuario). Estas mutaciones se realizarán mediante **Server Actions** que interactúan directamente con la base de datos a través de Prisma. Esto reduce el código de puente, previene errores de "waterfall" y facilita el tipado completo (end-to-end type safety).
*   **UI Optimista (useOptimistic):** Para que la interfaz (especialmente al montar equipos/drafts) se sienta como una aplicación nativa super-rápida, los cambios en cantidades o añadidos al equipo se reflejarán instantáneamente en el UI de forma optimista mientras la Server Action ocurre en background. Si el servidor falla (ej. supera límite de puntos en validación backend), la UI hace un rollback instantáneo.

## 2. Lógica de Puntos (Dual Validation)

*   **Regla de Negocio:** Un "Draft" (Equipo) no puede exceder el `point_limit` asignado al momento de su creación, salvo configuraciones manuales excepcionales. `total_cost = Sumatoria(miniatura_coste * cantidad)`
*   **Decisión:** Esta validación de negocio NO puede recaer solo en el cliente por seguridad, pero TAMPOCO puede residir solo en el servidor para evitar latencia frustrante en la UX.
*   **Implementación Dual:**
    *   **Cliente:** El estado de la UI (Zustand/React State) bloqueará los botones de "Añadir" cuando el costo proyectado supere el límite.
    *   **Servidor:** La Server Action que procesa el guardado en la tabla `DraftMiniature` realizará su propia validación sumando los costos actuales de la BD antes del commit transaccional. Si un usuario burla el frontend, la DB rechazará la operación por límite excedido.

## 3. Versionado Inmutable de Drafts (JSON Snapshot)

*   **El Problema:** En los juegos de miniaturas con formato torneo o competiciones, el balance es fundamental. Si hoy creo un equipo de 100 puntos y mañana el "Admin" balancea (nerfea/bufea) una miniatura custom bajando su vida o coste, mi equipo guardado puede volverse inválido (costar de repente 101 puntos) o verse modificado sin mi permiso histórico.
*   **La Solución Elegida:** La tabla `DraftVersion` guardará el estado exacto de cada miniatura al momento exacto en el que el Draft se da por "válido y guardado" en un campo `JSONB`.
*   **Por qué JSON en lugar de Diffs?** Calcular diferencias o guardar referencias históricas tabla a tabla aumentaría la complejidad exponencialmente. Para una app pequeña orientada a usuarios privados (~5 amigos), el almacenamiento no es un problema limitante. Guardar el estado completo en un `JSONB` desnormalizado es una solución drásticamente más limpia, fácil de parsear y visualizar desde el front.

## 4. Búsqueda y Filtrado en el Servidor

*   **Regla:** Las búsquedas son simplificadas intencionadamente para evitar carga excesiva. No se buscará "Full Text Search" dentro de las descripciones o habilidades complejas (campo `abilities`), únicamente en campos indexados: `nombre`, `facción`, `tirada/set` y rangos de `coste`.
*   **Por qué?** Permite usar índices sencillos B-Tree en Postgres, haciendo que las búsquedas a través de Server Components o query params en la URL sean extremadamente rápidas, incluso en la "primera carga". Además, se prioriza que la interfaz móvil reciba los datos ya filtrados en vez de descargar los cientos de registros al cliente y filtrarlos en memoria (Client-side filtering).

## 5. Offline & PWA (El Cierre de Ciclo)

*   Dado el contexto de uso en torneos físicos donde puede no haber internet fiable:
*   Se configurará un Service Worker (y librerías como `next-pwa` o el soporte PWA nativo) para cachear los `Server Components` y los archivos estáticos (imágenes en S3).
*   La aplicación offline será de **Solo Lectura**. El usuario podrá consultar las stats, los drafts ya creados y las listas, pero las Server Actions de creación o mutación estarán deshabilitadas hasta que se recupere la conexión.

## 6. Control de Acceso (RBAC Cerrado)

*   **Protección de Datos Base:** El rol `USER` (Los "mongolos") solo podrá consumir datos, listar su catálogo y gestionar sus propios drafts.
*   **Creación Centralizada:** El rol `ADMIN` (Superadmin) tiene el monopolio de subir nuevas miniaturas custom (y sus fotos) o alterar estadísticas. Esto previene un catálogo caótico con miniaturas desbalanceadas creadas a lo loco. El `ADMIN` se creará mediante un script `seed` utilizando variables de entorno de un archivo `.env` o similar.