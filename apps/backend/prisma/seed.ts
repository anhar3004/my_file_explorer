import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const connectionString = process.env.DATABASE_URL || "mysql://root:@localhost:3306/my_file_explorer_db";

// Adapter untuk MySQL
const adapter = new PrismaMariaDb(connectionString);
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.fileItem.deleteMany();

  await prisma.fileItem.create({
    data: {
      name: 'C: (Local Disk)',
      isFolder: true,
      children: {
        create: [
          {
            name: 'Program Files',
            isFolder: true
          },
          {
            name: 'Users',
            isFolder: true,
            children: {
              create: [
                {
                  name: 'Administrator',
                  isFolder: true,
                  children: {
                    create: [
                      {
                        name: 'Documents',
                        isFolder: true,
                      },
                      {
                        name: 'Downloads',
                        isFolder: true
                      },
                      {
                        name: 'Pictures',
                        isFolder: true
                      },
                      {
                        name: 'Music',
                        isFolder: true
                      },
                      {
                        name: 'Videos',
                        isFolder: true
                      }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });