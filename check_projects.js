const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
db.project
  .findMany()
  .then((projects) => {
    console.log('Total projects:', projects.length);
    if (projects.length > 0) {
      console.log('First project:', projects[0].id, projects[0].status);
    }
  })
  .finally(() => db.$disconnect());
