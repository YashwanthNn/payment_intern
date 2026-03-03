const { PrismaClient } = require('@prisma/client');
const express = require('express');
const cors = require('cors');

const prisma = new PrismaClient();
const app = express();
const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// 🔹 0. Create New Invoice
app.post('/api/invoices', async (req, res) => {
    const { invoiceNumber, customerName, issueDate, dueDate, items } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ error: 'Invoice must have at least one line item' });
    }

    try {
        // Calculate line totals and grand total
        const lineItems = items.map(item => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            lineTotal: item.quantity * item.unitPrice
        }));

        const total = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);

        const invoice = await prisma.invoice.create({
            data: {
                invoiceNumber,
                customerName,
                issueDate: new Date(issueDate),
                dueDate: new Date(dueDate),
                status: 'DRAFT',
                total: total,
                amountPaid: 0,
                balanceDue: total,
                isArchived: false,
                lineItems: {
                    create: lineItems
                },
            },
            include: {
                lineItems: true
            }
        });

        res.status(201).json(invoice);
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(400).json({ error: 'Invoice number already exists' });
        }
        res.status(500).json({ error: error.message });
    }
});

// 🔹 1. Get Invoice Details
app.get('/api/invoices/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const invoice = await prisma.invoice.findUnique({
            where: { id: parseInt(id) },
            include: {
                lineItems: true,
                payments: true,
            },
        });

        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        res.json(invoice);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 🔹 2. Add Payment
app.post('/api/invoices/:id/payments', async (req, res) => {
    const { id } = req.params;
    const { amount, transferredBy } = req.body;

    if (amount <= 0) {
        return res.status(400).json({ error: 'Amount must be greater than 0' });
    }

    try {
        const invoice = await prisma.invoice.findUnique({
            where: { id: parseInt(id) },
        });

        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        if (amount > invoice.balanceDue) {
            return res.status(400).json({ error: 'Amount cannot exceed balance due' });
        }

        const updatedAmountPaid = invoice.amountPaid + amount;
        const updatedBalanceDue = invoice.total - updatedAmountPaid;
        const updatedStatus = updatedBalanceDue === 0 ? 'PAID' : invoice.status;

        const payment = await prisma.payment.create({
            data: {
                invoiceId: parseInt(id),
                amount: amount,
                transferredBy: transferredBy || 'unknown',
            },
        });

        const updatedInvoice = await prisma.invoice.update({
            where: { id: parseInt(id) },
            data: {
                amountPaid: updatedAmountPaid,
                balanceDue: updatedBalanceDue,
                status: updatedStatus,
            },
            include: {
                lineItems: true,
                payments: true,
            },
        });

        res.json({ payment, invoice: updatedInvoice });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 🔹 3. Archive Invoice
app.post('/api/invoices/:id/archive', async (req, res) => {
    const { id } = req.params;
    try {
        const invoice = await prisma.invoice.update({
            where: { id: parseInt(id) },
            data: { isArchived: true },
        });
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 🔹 4. Restore Invoice
app.post('/api/invoices/:id/restore', async (req, res) => {
    const { id } = req.params;
    try {
        const invoice = await prisma.invoice.update({
            where: { id: parseInt(id) },
            data: { isArchived: false },
        });
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
