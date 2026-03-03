# Invoice Details Module

A full-stack invoice management system with a focus on detailed invoice viewing, payment processing, and archiving.

## 🚀 Features
- **Invoice Overview**: Professional, modern layout inspired by Monefy.
- **Payment Handling**: Add payments with balance due tracking and status updates.
- **Archiving**: Archive and restore invoices.
- **Responsive Design**: Clean and interactive UI built with React and Tailwind CSS.
- **Internal API**: Express backend with Prisma and SQLite.

## 🛠️ Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Lucide React, Axios.
- **Backend**: Node.js, Express, Prisma, SQLite (@libsql/client).

---

## 🏗️ Setup Instructions

### 1. Prerequisites
- Node.js (v24+ recommended)
- npm

### 2. Backend Setup
```bash
cd backend
npm install
npx prisma migrate dev --name init
node prisma/seed.js
npm start
```
*The backend will run on [http://localhost:5001](http://localhost:5001)*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*The frontend will run on [http://localhost:5173](http://localhost:5173)*

---

## 🧠 Business Rules Implemented
1. **Line Total**: Calculated as `quantity * unitPrice`.
2. **Total**: Sum of all line totals.
3. **Balance Due**: Calculated as `total - amountPaid`.
4. **Overpayment Prevention**: Payments cannot exceed the current `balanceDue`.
5. **Status Update**: If `balanceDue` reaches 0, the invoice status automatically changes to `PAID`.
6. **Archiving**: Invoices can be archived (`isArchived: true`) and restored.

## 📂 Project Structure
- `/backend`: Express API, Prisma schema, and migrations.
- `/frontend`: React application with Vite and Tailwind.
