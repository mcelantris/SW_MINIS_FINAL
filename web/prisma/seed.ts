import { PrismaClient, Role } from '@prisma/client'

const prisma = new PrismaClient()

// Nota: En un entorno de producción, esto debería generarse con bcrypt o similar.
// Para propósitos de este seed inicial, usaremos un hash estático.
const ADMIN_PASSWORD_HASH = "hashed_password_placeholder"; 

async function main() {
  console.log(`Start seeding ...`)

  // 1. Crear el usuario Superadmin
  const superadmin = await prisma.user.upsert({
    where: { username: 'superadmin' },
    update: {},
    create: {
      username: 'superadmin',
      password_hash: ADMIN_PASSWORD_HASH, 
      role: Role.ADMIN,
    },
  })
  console.log(`Created Superadmin user with id: ${superadmin.id}`)

  // 2. Crear un usuario regular de prueba
  const regularUser = await prisma.user.upsert({
    where: { username: 'jugador1' },
    update: {},
    create: {
      username: 'jugador1',
      password_hash: "hashed_password_placeholder",
      role: Role.USER,
    },
  })
  console.log(`Created Regular user with id: ${regularUser.id}`)

  // 3. Crear algunas miniaturas de prueba (Data inicial de ejemplo)
  const darthVader = await prisma.miniature.create({
    data: {
      name: 'Darth Vader, Sith Lord',
      faction: 'Imperial',
      set: 'Universe',
      cost: 71,
      attack: 16,
      defense: 22,
      hp: 140,
      abilities: {
        "Melee Attack": "Can attack only adjacent enemies.",
        "Double Attack": "On his turn, this character can make 1 extra attack instead of moving.",
        "Force Grip 2": "Force 2, replaces attacks: sight; 20 damage."
      },
      is_custom: false,
    }
  })
  console.log(`Created Miniature: ${darthVader.name}`)

  const lukeSkywalker = await prisma.miniature.create({
    data: {
      name: 'Luke Skywalker, Jedi Knight',
      faction: 'Rebel',
      set: 'Rebel Storm',
      cost: 34,
      attack: 12,
      defense: 19,
      hp: 100,
      abilities: {
        "Melee Attack": "Can attack only adjacent enemies.",
        "Lightsaber Deflect": "Force 1: When hit by a nonmelee attack, this character takes no damage with a save of 11."
      },
      is_custom: false,
    }
  })
  console.log(`Created Miniature: ${lukeSkywalker.name}`)

  console.log(`Seeding finished.`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
