const { PrismaClient } = require('@prisma/client');

async function main() {
    const prisma = new PrismaClient({});
    try {
        const result = await prisma.$queryRawUnsafe("SELECT name FROM sqlite_master WHERE type='table';");
        console.log('Tables in database (Default Client):', result);
    } catch (e) {
        console.error('Error querying database (Default Client):', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
