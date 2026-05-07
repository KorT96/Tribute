import { db } from '@/lib/db'

async function seed() {
  // Create default admin
  const existingAdmin = await db.admin.findUnique({
    where: { username: 'admin' }
  })

  if (!existingAdmin) {
    await db.admin.create({
      data: {
        username: 'admin',
        password: 'admin123',
      }
    })
    console.log('Default admin created: admin / admin123')
  } else {
    console.log('Admin already exists')
  }

  // Create some sample approved tributes
  const tributeCount = await db.tribute.count()
  if (tributeCount === 0) {
    await db.tribute.createMany({
      data: [
        {
          name: 'Adaeze Okonkwo',
          relationship: 'Childhood Friend',
          message: 'Chizoma was the kind of person who lit up every room she walked into. Her laughter was contagious, and her kindness knew no bounds. I will forever cherish the memories of our childhood adventures. Rest in peace, my dear friend.',
          status: 'APPROVED',
        },
        {
          name: 'Emeka Nwosu',
          relationship: 'Colleague',
          message: 'Working with Chizoma was a blessing. She was not just a colleague but a mentor and a friend. Her dedication to excellence and her warm spirit inspired everyone around her. She will be deeply missed.',
          status: 'APPROVED',
        },
        {
          name: 'Mrs. Ifeoma Chukwu',
          relationship: 'Neighbor',
          message: 'Chizoma was the most caring neighbor anyone could ask for. She always checked on everyone and never hesitated to lend a helping hand. Her spirit of generosity will never be forgotten.',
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
