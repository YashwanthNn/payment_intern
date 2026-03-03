const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const invoice = await prisma.invoice.create({
        data: {
            invoiceNumber: 'INV-2024-001',
            customerName: 'Jennifer Richards',
            issueDate: new Date('2024-05-18'),
            dueDate: new Date('2024-06-18'),
            status: 'DRAFT',
            total: 1000.0,
            amountPaid: 300.0,
            balanceDue: 700.0,
            isArchived: false,
            lineItems: {
                create: [
                    { description: 'Graphic Design Service', quantity: 2, unitPrice: 300.0, lineTotal: 600.0 },
                    { description: 'Web Development', quantity: 1, unitPrice: 400.0, lineTotal: 400.0 },
                ],
            },
            payments: {
                create: [
                    { amount: 300.0, transferredBy: 'Bank Transfer - Wells Fargo', paymentDate: new Date('2024-05-20') }
                ]
            }
        },
    });

    console.log({ invoice });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
