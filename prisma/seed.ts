import { db } from '@/lib/db'
import bcrypt from 'bcrypt'

async function seed() {
  // Create or update default admin with hashed password
  const hashedPassword = await bcrypt.hash('admin1234', 10)

  await db.admin.upsert({
    where: { username: 'admin' },
    update: { password: hashedPassword },
    create: {
      username: 'admin',
      password: hashedPassword,
    },
  })
  console.log('Default admin seeded: admin / admin1234')

  // Create some sample approved tributes
  const tributeCount = await db.tribute.count()
  if (tributeCount === 0) {
    await db.tribute.createMany({
      data: [
        {
          name: 'Adaeze Okonkwo',
          message: 'Chizorma was the kind of person who lit up every room she walked into. Her laughter was contagious, and her kindness knew no bounds. I will forever cherish the memories of our childhood adventures. Rest in peace, my dear friend.',
          status: 'APPROVED',
        },
        {
          name: 'Emeka Nwosu',
          message: 'Working with Chizorma was a blessing. She was not just a colleague but a mentor and a friend. Her dedication to excellence and her warm spirit inspired everyone around her. She will be deeply missed.',
          status: 'APPROVED',
        },
        {
          name: 'Mrs. Ifeoma Chukwu',
          message: 'Chizorma was the most caring neighbor anyone could ask for. She always checked on everyone and never hesitated to lend a helping hand. Her spirit of generosity will never be forgotten.',
          status: 'APPROVED',
        },
      ]
    })
    console.log('Sample tributes created')
  } else {
    console.log('Tributes already exist')
  }
}

seed()
  .catch(console.error)
  .finally(() => db.$disconnect())
