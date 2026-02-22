import { Expense } from '../types';

interface Props {
    expenses: Expense[];
    loading: boolean;
}

export default function ExpenseList({ expenses, loading }: Props) {
    if (loading) {
        return (
            <div className="card">
                <h2>📋 Expenses</h2>
                <div className="loading-spinner">Loading...</div>
            </div>
        );
    }

    return (
        <div className="card">
            <h2>📋 All Expenses ({expenses.length})</h2>
            {expenses.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">🧾</span>
                    <p>No expenses yet. Add one above!</p>
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Vendor</th>
                                <th>Category</th>
                                <th>Amount</th>
                                <th>Description</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.map(exp => (
                                <tr key={exp.id} className={exp.anomaly ? 'anomaly-row' : ''}>
                                    <td>{new Date(exp.date).toLocaleDateString('en-IN')}</td>
                                    <td className="vendor-cell">{exp.vendorName}</td>
                                    <td>
                                        <span className={`badge badge-${getCategoryColor(exp.category)}`}>
                                            {exp.category}
                                        </span>
                                    </td>
                                    <td className="amount-cell">₹{exp.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                    <td className="desc-cell">{exp.description || '—'}</td>
                                    <td>
                                        {exp.anomaly ? (
                                            <span className="badge badge-anomaly" title="Amount is more than 3× the category average">
                                                ⚠️ Anomaly
                                            </span>
                                        ) : (
                                            <span className="badge badge-normal">✓ Normal</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

function getCategoryColor(category: string): string {
    const map: Record<string, string> = {
        Food: 'food',
        Transport: 'transport',
        Shopping: 'shopping',
        Entertainment: 'entertainment',
        Healthcare: 'healthcare',
        Utilities: 'utilities',
    };
    return map[category] || 'default';
}
