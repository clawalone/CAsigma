const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
    const user = await prisma.user.findFirst({
        include: { companyRoles: true }
    });
    console.log(JSON.stringify(user, null, 2));
    await prisma.$disconnect();
}

check();
