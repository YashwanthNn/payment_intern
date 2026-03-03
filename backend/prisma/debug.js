const { PrismaClient } = require('@prisma/client');
const { PrismaLibSql } = require('@prisma/adapter-libsql');
const fs = require('fs');
const path = require('path');

async function main() {
    const dbPath = path.resolve('prisma/dev.db');
    console.log('Database Path:', dbPath);
    console.log('Database Exists:', fs.existsSync(dbPath));

    const adapter = new PrismaLibSql({
        url: `file:${dbPath}`,
    });
    const prisma = new PrismaClient({ adapter });

    try {
        const result = await prisma.$queryRawUnsafe("SELECT name FROM sqlite_master WHERE type='table';");
        console.log('Tables in database:', result);
    } catch (e) {
        console.error('Error querying database:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
