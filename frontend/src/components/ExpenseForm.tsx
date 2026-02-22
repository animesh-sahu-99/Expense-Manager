import { useState } from 'react';
import { ExpenseRequest } from '../types';
import { expenseApi } from '../services/api';

interface Props {
    onExpenseAdded: () => void;
}

export default function ExpenseForm({ onExpenseAdded }: Props) {
    const [form, setForm] = useState<ExpenseRequest>({
        date: new Date().toISOString().split('T')[0],
        amount: 0,
        vendorName: '',
        description: '',
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.vendorName.trim() || form.amount <= 0) {
            setMessage({ text: 'Please fill in all required fields', type: 'error' });
            return;
        }
        setLoading(true);
        setMessage(null);
        try {
            const result = await expenseApi.create(form);
            setMessage({
                text: result.anomaly
                    ? `⚠️ Expense added — flagged as ANOMALY (unusually high for "${result.category}")`
                    : `✅ Expense added → ${result.category}`,
                type: result.anomaly ? 'error' : 'success',
            });
            setForm({ date: new Date().toISOString().split('T')[0], amount: 0, vendorName: '', description: '' });
            onExpenseAdded();
        } catch {
            setMessage({ text: 'Failed to add expense. Please try again.', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <h2>➕ Add Expense</h2>
            <form onSubmit={handleSubmit} className="expense-form">
                <div className="form-grid">
                    <div className="form-group">
                        <label htmlFor="expense-date">Date</label>
                        <input
                            id="expense-date"
                            type="date"
                            value={form.date}
                            onChange={e => setForm({ ...form, date: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="expense-amount">Amount (₹)</label>
                        <input
                            id="expense-amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            placeholder="0.00"
                            value={form.amount || ''}
                            onChange={e => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="expense-vendor">Vendor Name</label>
                        <input
                            id="expense-vendor"
                            type="text"
                            placeholder="e.g. Swiggy, Amazon, Uber"
                            value={form.vendorName}
                            onChange={e => setForm({ ...form, vendorName: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="expense-description">Description</label>
                        <input
                            id="expense-description"
                            type="text"
                            placeholder="Optional description"
                            value={form.description}
                            onChange={e => setForm({ ...form, description: e.target.value })}
                        />
                    </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Adding...' : 'Add Expense'}
                </button>
            </form>
            {message && (
                <div className={`alert alert-${message.type}`}>{message.text}</div>
            )}
        </div>
    );
}
