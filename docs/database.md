# 🗄️ Database Architecture (Prisma & PostgreSQL)

Esta es la definición técnica completa del esquema de base de datos para la aplicación **Star Wars Miniatures Manager**, usando **Prisma** como ORM y **PostgreSQL** alojado en **Supabase**.

## Prisma Schema Draft

```prisma
// schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  USER
  ADMIN
}

model User {
  id            String      @id @default(uuid())
  username      String      @unique
  password_hash String
  role          Role        @default(USER) // ADMIN can create custom minis and users
  created_at    DateTime    @default(now())

  drafts        Draft[]
  custom_minis  Miniature[] // Relación con miniaturas creadas por el admin
}

model Miniature {
  id          String   @id @default(uuid())
  name        String
  faction     String
  set         String   // Nombre de la tirada (ej. "Masters of the Force")
  cost        Int
  attack      Int?
  defense     Int?
  hp          Int?
  abilities   Json?    // Habilidades en formato JSON estructurado
  is_custom   Boolean  @default(false)
  image_url   String?  // URL del bucket en Supabase Storage
  
  created_by  String?  // Foreign key al Admin que la creó
  user        User?    @relation(fields: [created_by], references: [id])
  
  created_at  DateTime @default(now())
  updated_at  DateTime @updatedAt

  drafts      DraftMiniature[]
}

model Draft {
  id          String   @id @default(uuid())
  name        String
  user_id     String
  user        User     @relation(fields: [user_id], references: [id], onDelete: Cascade)
  point_limit Int      // Límite máximo de puntos establecido (ej. 100, 150, 200)
  
  created_at  DateTime @default(now())
  updated_at  DateTime @updatedAt

  miniatures  DraftMiniature[]
  versions    DraftVersion[]
}

model DraftMiniature {
  id           String    @id @default(uuid())
  draft_id     String
  draft        Draft     @relation(fields: [draft_id], references: [id], onDelete: Cascade)
  miniature_id String
  miniature    Miniature @relation(fields: [miniature_id], references: [id], onDelete: Restrict)
  quantity     Int       @default(1)
  
  @@unique([draft_id, miniature_id]) // Evitar duplicados de la misma miniatura en el mismo draft
}

model DraftVersion {
  id         String   @id @default(uuid())
  draft_id   String
  draft      Draft    @relation(fields: [draft_id], references: [id], onDelete: Cascade)
  
  snapshot   Json     // Estado completo desnormalizado (lista de minis, stats y cantidades) al momento del guardado
  
  created_at DateTime @default(now())
}
```

## Consideraciones de Diseño
- **Role-based Access Control (RBAC):** `Role` Enum restringe la creación de contenido custom solo al `ADMIN` (Superadmin), protegiendo la integridad del catálogo oficial de los usuarios estándar.
- **Snapshot JSON (`DraftVersion.snapshot`):** Este patrón arquitectónico es crucial. En lugar de referenciar IDs o calcular *diffs*, el sistema guardará el estado exacto de cada miniatura en el momento en que se añade al equipo. Esto garantiza que si un Admin edita una miniatura custom en el catálogo global más adelante, las listas de torneo históricas creadas por los usuarios no se rompan ni cambien retrospectivamente, manteniendo la integridad competitiva.
- **Supabase Storage (`Miniature.image_url`):** Se delega la gestión de archivos binarios (imágenes `.jpg`) fuera de la base de datos para no saturarla, alojando los archivos en S3 y guardando aquí únicamente la ruta o URL pública.