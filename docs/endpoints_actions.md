# 📡 Endpoints & Server Actions Documentation

Dada la arquitectura de **Next.js App Router**, hemos prescindido de una API REST tradicional para el CRUD interno. En su lugar, utilizamos **React Server Actions**, que son funciones asíncronas ejecutadas en el servidor que pueden ser llamadas directamente desde los componentes del cliente o servidor.

Esto proporciona un tipado estricto (End-to-End Type Safety) y reduce la complejidad del fetching de datos.

---

## 🔒 Autenticación y Autorización

Todas las Server Actions que modifiquen datos verificarán la sesión del usuario actual (probablemente usando `next-auth` o similar). Si el usuario no está autenticado, la acción lanzará un error o redirigirá al login. Las acciones marcadas como **[ADMIN ONLY]** verificarán además que el rol del usuario en sesión sea `ADMIN`.

---

## 📦 Acciones de Miniaturas (Miniatures Actions)

Estas acciones gestionan el catálogo de miniaturas del juego.

### `createCustomMiniatureAction(data: MiniatureFormData, imageFile: File)` **[ADMIN ONLY]**
*   **Descripción:** Permite al Superadmin añadir una nueva miniatura personalizada al juego.
*   **Proceso:**
    1.  Verifica que el usuario sea `ADMIN`.
    2.  Valida el peso y formato del `imageFile` (ej. < 1MB).
    3.  Sube el archivo a **Supabase Storage** y obtiene la URL pública (`image_url`).
    4.  Crea un nuevo registro en la tabla `Miniature` con `is_custom: true`, los datos recibidos y el `created_by` apuntando al ID del Admin.
*   **Retorno:** El objeto de la nueva miniatura o un error de validación.

### `updateCustomMiniatureAction(id: string, data: Partial<MiniatureFormData>, imageFile?: File)` **[ADMIN ONLY]**
*   **Descripción:** Permite al Superadmin editar las estadísticas o imagen de una miniatura personalizada existente.
*   **Proceso:** Similar a la creación, pero actualiza el registro existente. Si se proporciona una nueva imagen, se sube a Storage y se actualiza la URL.

### `deleteCustomMiniatureAction(id: string)` **[ADMIN ONLY]**
*   **Descripción:** Elimina una miniatura personalizada (soft delete recomendado, o hard delete si no está en ningún DraftVersion).
*   **Nota:** Si la miniatura está en un Draft histórico (`DraftVersion`), eliminarla no romperá ese Draft gracias al Snapshot JSON, pero no aparecerá en el catálogo para nuevos equipos.

---

## 📝 Acciones de Drafts (Equipos)

Estas acciones son las que usarán los jugadores (rol `USER`) para armar sus listas.

### `createDraftAction(data: { name: string, point_limit: number })`
*   **Descripción:** Crea un nuevo contenedor vacío para un equipo.
*   **Proceso:**
    1.  Verifica la sesión del usuario.
    2.  Crea un nuevo registro en `Draft` asociado al `user_id` de la sesión.
*   **Retorno:** El objeto del nuevo Draft (con ID para redirigir a su vista de edición).

### `updateDraftAction(id: string, data: { name?: string, point_limit?: number })`
*   **Descripción:** Edita el nombre o el límite de puntos de un Draft existente (solo si pertenece al usuario en sesión).

### `deleteDraftAction(id: string)`
*   **Descripción:** Elimina completamente un Draft y sus relaciones (`DraftMiniature` y `DraftVersion` se borran en cascada).

### `addMiniatureToDraftAction(draftId: string, miniatureId: string, quantity: number = 1)`
*   **Descripción:** Añade una miniatura a la lista del Draft actual o incrementa su cantidad.
*   **Proceso Crítico (Validación de Puntos):**
    1.  Verifica que el Draft pertenece al usuario.
    2.  Obtiene el `point_limit` del Draft.
    3.  Suma el coste total actual (basado en la BD, no en lo que envíe el cliente).
    4.  Suma el coste de la nueva miniatura multiplicada por la cantidad.
    5.  Si el nuevo total excede el `point_limit`, lanza un error y bloquea la transacción.
    6.  Si es válido, realiza un "Upsert" en `DraftMiniature` (crea o actualiza la cantidad).

### `removeMiniatureFromDraftAction(draftId: string, miniatureId: string)`
*   **Descripción:** Disminuye la cantidad o elimina por completo la miniatura del Draft.

### `saveDraftVersionAction(draftId: string)`
*   **Descripción:** (Crucial para el versionado) Congela el estado actual del Draft en un snapshot.
*   **Proceso:**
    1.  Obtiene todas las miniaturas y cantidades actuales del Draft (`DraftMiniature` + `Miniature`).
    2.  Estructura esos datos en un gran objeto JSON.
    3.  Guarda ese JSON en un nuevo registro en la tabla `DraftVersion`.
*   **Cuándo se llama:** Esta acción puede ejecutarse automáticamente de fondo tras cada modificación del Draft, o mediante un botón explícito de "Guardar Versión / Finalizar Draft" en la UI.

---

## 👥 Acciones de Usuarios (Users)

### `createUserAction(data: UserFormData)` **[ADMIN ONLY]**
*   **Descripción:** Permite al Superadmin registrar nuevos usuarios (amigos) en el sistema.
*   **Proceso:**
    1.  Verifica rol `ADMIN`.
    2.  Hashea la contraseña proporcionada (ej. con `bcrypt`).
    3.  Crea el usuario en la BD con rol `USER` por defecto.

---

## 🔍 Consultas de Datos (Data Fetching / Querying)

Al usar React Server Components, las consultas de lectura (`GET`) se realizarán directamente en los componentes del servidor mediante consultas Prisma, no a través de Server Actions (que están pensadas para mutaciones/POST).

Ejemplo de consulta en un Server Component para el catálogo:
```typescript
// /app/miniatures/page.tsx
const miniatures = await prisma.miniature.findMany({
  where: {
    name: { contains: searchParams.query, mode: 'insensitive' },
    faction: searchParams.faction,
  },
  orderBy: { name: 'asc' },
});
```

*Nota: Solo se expondrán endpoints de API REST `/api/...` si en el futuro se requiere acceso desde una aplicación externa (ej. una app móvil nativa) o para webhooks de servicios de terceros (como un hook del Storage).*