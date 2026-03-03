import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Plus,
    ArrowLeft,
    MoreVertical,
    Download,
    Archive,
    RotateCcw,
    Calendar,
    User,
    CheckCircle2,
    Clock,
    History,
    CreditCard
} from 'lucide-react';
import { format } from 'date-fns';

const App = () => {
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [transferredBy, setTransferredBy] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchInvoice = async () => {
        try {
            const res = await axios.get('/api/invoices/1'); // Fetching seed data 1
            setInvoice(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoice();
    }, []);

    const handleAddPayment = async (e) => {
        e.preventDefault();
        if (!paymentAmount || isNaN(paymentAmount)) return;

        setSubmitting(true);
        try {
            await axios.post(`/api/invoices/${invoice.id}/payments`, {
                amount: parseFloat(paymentAmount),
                transferredBy: transferredBy
            });
            setPaymentAmount('');
            setTransferredBy('');
            setShowPaymentModal(false);
            fetchInvoice();
        } catch (err) {
            alert(err.response?.data?.error || 'Error adding payment');
        } finally {
            setSubmitting(false);
        }
    };

    const handleArchive = async () => {
        try {
            const url = invoice.isArchived
                ? `/api/invoices/${invoice.id}/restore`
                : `/api/invoices/${invoice.id}/archive`;
            await axios.post(url);
            fetchInvoice();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-vh-100 bg-invoice-bg">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-invoice-accent"></div>
        </div>
    );

    if (!invoice) return (
        <div className="flex items-center justify-center min-vh-100 bg-invoice-bg">
            <div className="text-invoice-primary font-semibold">Invoice not found.</div>
        </div>
    );

    return (
        <div className="min-h-screen bg-invoice-bg p-4 md:p-8 font-inter lowercase">
            <div className="max-w-4xl mx-auto">
                {/* Navigation & Actions */}
                <div className="flex justify-between items-center mb-8">
                    <button className="flex items-center text-invoice-secondary hover:text-invoice-primary transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-2" /> back to invoices
                    </button>
                    <div className="flex space-x-3">
                        <button className="p-2 hover:bg-white rounded-full transition-colors border border-transparent hover:border-invoice-border">
                            <Download className="w-5 h-5 text-invoice-secondary" />
                        </button>
                        <button
                            onClick={handleArchive}
                            className="p-2 hover:bg-white rounded-full transition-colors border border-transparent hover:border-invoice-border"
                            title={invoice.isArchived ? "restore" : "archive"}
                        >
                            {invoice.isArchived ? <RotateCcw className="w-5 h-5 text-invoice-secondary" /> : <Archive className="w-5 h-5 text-invoice-secondary" />}
                        </button>
                        <button className="p-2 hover:bg-white rounded-full transition-colors border border-transparent hover:border-invoice-border">
                            <MoreVertical className="w-5 h-5 text-invoice-secondary" />
                        </button>
                    </div>
                </div>

                {/* Invoice Header Card */}
                <div className="bg-white rounded-3xl p-8 mb-6 border border-invoice-border shadow-sm">
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
                        <div>
                            <div className="text-invoice-accent font-bold text-sm tracking-wider uppercase mb-1">
                                {invoice.invoiceNumber}
                            </div>
                            <h1 className="text-3xl font-bold text-invoice-primary truncate max-w-md">
                                {invoice.customerName}
                            </h1>
                        </div>
                        <div className={`px-4 py-1.5 rounded-full text-sm font-semibold flex items-center ${invoice.status === 'PAID'
                            ? 'bg-status-paid-bg text-status-paid-text'
                            : 'bg-status-draft-bg text-status-draft-text'
                            }`}>
                            {invoice.status === 'PAID' ? <CheckCircle2 className="w-4 h-4 mr-1.5" /> : <Clock className="w-4 h-4 mr-1.5" />}
                            {invoice.status}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 pt-8 border-t border-invoice-border">
                        <div className="flex items-center">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center mr-3 border border-invoice-border">
                                <Calendar className="w-5 h-5 text-invoice-secondary" />
                            </div>
                            <div>
                                <div className="text-invoice-secondary text-xs uppercase tracking-tight">issued date</div>
                                <div className="font-semibold text-sm">{format(new Date(invoice.issueDate), 'MMM dd, yyyy')}</div>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center mr-3 border border-invoice-border">
                                <Calendar className="w-5 h-5 text-invoice-secondary" />
                            </div>
                            <div>
                                <div className="text-invoice-secondary text-xs uppercase tracking-tight">due date</div>
                                <div className="font-semibold text-sm">{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</div>
                            </div>
                        </div>
                        <div className="flex items-center sm:col-span-2 md:col-span-1">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center mr-3 border border-invoice-border">
                                <User className="w-5 h-5 text-invoice-secondary" />
                            </div>
                            <div>
                                <div className="text-invoice-secondary text-xs uppercase tracking-tight">customer</div>
                                <div className="font-semibold text-sm max-w-[150px] truncate">{invoice.customerName}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Tabs / Sections */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main List */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-3xl overflow-hidden border border-invoice-border shadow-sm">
                            <div className="px-8 py-6 border-b border-invoice-border flex justify-between items-center">
                                <h3 className="font-bold text-lg">line items</h3>
                                <span className="text-xs font-semibold px-2 py-0.5 bg-gray-100 rounded text-invoice-secondary">
                                    {invoice.lineItems.length} items
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-gray-50/50">
                                            <th className="px-8 py-4 text-xs font-bold text-invoice-secondary uppercase tracking-wider">description</th>
                                            <th className="px-4 py-4 text-xs font-bold text-invoice-secondary uppercase tracking-wider text-center">qty</th>
                                            <th className="px-4 py-4 text-xs font-bold text-invoice-secondary uppercase tracking-wider text-right">price</th>
                                            <th className="px-8 py-4 text-xs font-bold text-invoice-secondary uppercase tracking-wider text-right">total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-invoice-border">
                                        {invoice.lineItems.map((item) => (
                                            <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-8 py-5">
                                                    <div className="font-semibold text-sm">{item.description}</div>
                                                </td>
                                                <td className="px-4 py-5 text-center text-sm font-medium text-invoice-secondary">{item.quantity}</td>
                                                <td className="px-4 py-5 text-right text-sm font-medium text-invoice-secondary">${item.unitPrice.toFixed(2)}</td>
                                                <td className="px-8 py-5 text-right text-sm font-bold">${item.lineTotal.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Payments History */}
                        <div className="bg-white rounded-3xl overflow-hidden border border-invoice-border shadow-sm">
                            <div className="px-8 py-6 border-b border-invoice-border flex justify-between items-center">
                                <div className="flex items-center space-x-2">
                                    <History className="w-5 h-5 text-invoice-accent" />
                                    <h3 className="font-bold text-lg">payment history</h3>
                                </div>
                                <button
                                    onClick={() => setShowPaymentModal(true)}
                                    disabled={invoice.status === 'PAID'}
                                    className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all ${invoice.status === 'PAID'
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                        : 'bg-invoice-accent text-white hover:bg-opacity-90 active:scale-95 shadow-lg shadow-invoice-accent/20'
                                        }`}
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>add payment</span>
                                </button>
                            </div>
                            <div className="px-8 py-4">
                                {invoice.payments.length > 0 ? (
                                    <div className="space-y-4">
                                        {invoice.payments.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate)).map((payment) => (
                                            <div key={payment.id} className="flex justify-between items-center p-4 rounded-2xl bg-gray-50 border border-invoice-border">
                                                <div className="flex items-center">
                                                    <div className="w-10 h-10 rounded-full bg-status-paid-bg flex items-center justify-center mr-3">
                                                        <CreditCard className="w-5 h-5 text-status-paid-text" />
                                                    </div>
                                                    <div>
                                                        <div>
                                                            <div className="text-sm font-bold text-invoice-primary">payment received</div>
                                                            <div className="text-xs text-invoice-secondary">
                                                                {format(new Date(payment.paymentDate), 'MMM dd, yyyy')} • by {payment.transferredBy}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-sm font-bold text-status-paid-text">+${payment.amount.toFixed(2)}</div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-10">
                                        <History className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                                        <p className="text-invoice-secondary text-sm">no payments found for this invoice.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Summary */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-3xl p-8 border border-invoice-border shadow-sm">
                            <h3 className="font-bold text-lg mb-6">summary</h3>
                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-invoice-secondary font-medium">subtotal</span>
                                    <span className="font-bold text-invoice-primary">${invoice.total.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-invoice-secondary font-medium">tax (0%)</span>
                                    <span className="font-bold text-invoice-primary">$0.00</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-invoice-secondary font-medium">amount paid</span>
                                    <span className="font-bold text-status-paid-text">${invoice.amountPaid.toFixed(2)}</span>
                                </div>
                                <div className="pt-4 border-t border-invoice-border flex justify-between items-center text-base">
                                    <span className="text-invoice-primary font-bold">total amount</span>
                                    <span className="font-black text-invoice-accent text-xl">${invoice.total.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="p-5 rounded-2xl bg-invoice-bg border border-invoice-border flex flex-col items-center">
                                <div className="text-xs font-bold text-invoice-secondary uppercase tracking-tight mb-1">balance due</div>
                                <div className={`text-2xl font-black ${invoice.balanceDue > 0 ? 'text-red-500' : 'text-status-paid-text'}`}>
                                    ${invoice.balanceDue.toFixed(2)}
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats or Promo Card */}
                        <div className="bg-invoice-accent rounded-3xl p-8 text-white relative overflow-hidden group shadow-xl shadow-invoice-accent/30">
                            <div className="relative z-10">
                                <h4 className="text-lg font-bold mb-2">ready to settle?</h4>
                                <p className="text-white/80 text-sm mb-6 leading-relaxed">easily manage your balances and keep track of all client payments in one place.</p>
                                <button className="bg-white text-invoice-accent px-6 py-2.5 rounded-xl font-bold text-sm group-hover:px-8 transition-all">
                                    view report
                                </button>
                            </div>
                            <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                            <div className="absolute bottom-[-40px] left-[-20px] w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-invoice-primary/40 backdrop-blur-sm"
                        onClick={() => !submitting && setShowPaymentModal(false)}
                    ></div>
                    <div className="bg-white rounded-3xl w-full max-w-md relative z-10 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-8 py-6 border-b border-invoice-border flex justify-between items-center">
                            <h3 className="font-bold text-xl">add payment</h3>
                            <button onClick={() => !submitting && setShowPaymentModal(false)} className="text-invoice-secondary hover:text-invoice-primary">&times;</button>
                        </div>
                        <form onSubmit={handleAddPayment} className="p-8">
                            <div className="mb-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-invoice-secondary uppercase tracking-wider mb-2">transferred by</label>
                                    <input
                                        type="text"
                                        required
                                        value={transferredBy}
                                        onChange={(e) => setTransferredBy(e.target.value)}
                                        className="w-full px-5 py-3 bg-invoice-bg border border-invoice-border rounded-2xl focus:ring-2 focus:ring-invoice-accent focus:border-transparent outline-none font-semibold text-sm transition-all"
                                        placeholder="e.g. John Doe / Bank Transfer"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-invoice-secondary uppercase tracking-wider mb-2">payment amount ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        max={invoice.balanceDue}
                                        min="0.01"
                                        required
                                        value={paymentAmount}
                                        onChange={(e) => setPaymentAmount(e.target.value)}
                                        className="w-full px-5 py-4 bg-invoice-bg border border-invoice-border rounded-2xl focus:ring-2 focus:ring-invoice-accent focus:border-transparent outline-none font-bold text-xl transition-all"
                                        placeholder="0.00"
                                    />
                                    <p className="mt-2 text-xs text-invoice-secondary">
                                        maximum allowed: <span className="font-bold text-invoice-primary">${invoice.balanceDue.toFixed(2)}</span>
                                    </p>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={submitting || !paymentAmount}
                                className="w-full bg-invoice-accent text-white py-4 rounded-2xl font-bold text-base hover:bg-opacity-90 transition-all flex items-center justify-center"
                            >
                                {submitting ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : 'confirm payment'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;
