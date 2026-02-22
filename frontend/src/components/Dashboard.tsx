import { useState, useEffect } from 'react';
import { DashboardData } from '../types';
import { expenseApi } from '../services/api';

export default function Dashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());

    const fetchDashboard = async () => {
        setLoading(true);
        try {
            const result = await expenseApi.getDashboard(month, year);
            setData(result);
        } catch {
            console.error('Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, [month, year]);

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
    ];

    if (loading) {
        return (
            <div className="card">
                <h2>📊 Dashboard</h2>
                <div className="loading-spinner">Loading dashboard...</div>
            </div>
        );
    }

    const categoryEntries = data ? Object.entries(data.monthlyTotalsByCategory) : [];
    const totalSpend = categoryEntries.reduce((sum, [, amount]) => sum + amount, 0);
    const maxCategoryAmount = categoryEntries.length > 0 ? Math.max(...categoryEntries.map(([, a]) => a)) : 1;

    return (
        <div className="dashboard">
            {/* Month/Year Selector */}
            <div className="card month-selector">
                <div className="selector-row">
                    <h2>📊 Dashboard</h2>
                    <div className="selector-controls">
                        <select value={month} onChange={e => setMonth(Number(e.target.value))} id="dash-month">
                            {monthNames.map((name, i) => (
                                <option key={i} value={i + 1}>{name}</option>
                            ))}
                        </select>
                        <select value={year} onChange={e => setYear(Number(e.target.value))} id="dash-year">
                            {[2024, 2025, 2026, 2027].map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card stat-total">
                    <div className="stat-icon">💰</div>
                    <div className="stat-content">
                        <span className="stat-label">Total Spend</span>
                        <span className="stat-value">₹{totalSpend.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                </div>
                <div className="stat-card stat-categories">
                    <div className="stat-icon">📂</div>
                    <div className="stat-content">
                        <span className="stat-label">Categories</span>
                        <span className="stat-value">{categoryEntries.length}</span>
                    </div>
                </div>
                <div className="stat-card stat-anomalies">
                    <div className="stat-icon">⚠️</div>
                    <div className="stat-content">
                        <span className="stat-label">Anomalies</span>
                        <span className="stat-value">{data?.anomalyCount ?? 0}</span>
                    </div>
                </div>
                <div className="stat-card stat-vendors">
                    <div className="stat-icon">🏪</div>
                    <div className="stat-content">
                        <span className="stat-label">Top Vendors</span>
                        <span className="stat-value">{data?.topVendors.length ?? 0}</span>
                    </div>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* Monthly Totals by Category */}
                <div className="card">
                    <h3>📈 Monthly Spending by Category</h3>
                    {categoryEntries.length === 0 ? (
                        <div className="empty-state">
                            <p>No expenses for {monthNames[month - 1]} {year}</p>
                        </div>
                    ) : (
                        <div className="category-bars">
                            {categoryEntries.map(([category, amount]) => (
                                <div className="bar-row" key={category}>
                                    <div className="bar-label">
                                        <span className={`badge badge-${getCategoryColor(category)}`}>{category}</span>
                                        <span className="bar-amount">₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                    </div>
                                    <div className="bar-track">
                                        <div
                                            className={`bar-fill bar-${getCategoryColor(category)}`}
                                            style={{ width: `${(amount / maxCategoryAmount) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Top 5 Vendors */}
                <div className="card">
                    <h3>🏆 Top 5 Vendors by Spend</h3>
                    {data?.topVendors.length === 0 ? (
                        <div className="empty-state"><p>No data available</p></div>
                    ) : (
                        <div className="vendor-list">
                            {data?.topVendors.map((vendor, i) => (
                                <div className="vendor-item" key={vendor.vendorName}>
                                    <div className="vendor-rank">#{i + 1}</div>
                                    <div className="vendor-info">
                                        <span className="vendor-name">{vendor.vendorName}</span>
                                        <span className="vendor-amount">₹{vendor.totalSpend.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Anomalies */}
            {data && data.anomalies.length > 0 && (
                <div className="card anomaly-card">
                    <h3>🚨 Anomalies Detected</h3>
                    <p className="text-muted">Expenses flagged as more than 3× the category average</p>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Vendor</th>
                                    <th>Category</th>
                                    <th>Amount</th>
                                    <th>Description</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.anomalies.map(exp => (
                                    <tr key={exp.id} className="anomaly-row">
                                        <td>{new Date(exp.date).toLocaleDateString('en-IN')}</td>
                                        <td>{exp.vendorName}</td>
                                        <td><span className={`badge badge-${getCategoryColor(exp.category)}`}>{exp.category}</span></td>
                                        <td className="amount-cell">₹{exp.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                        <td>{exp.description || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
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
