import { useState, useEffect, useCallback } from 'react';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import CsvUpload from './components/CsvUpload';
import ExpenseList from './components/ExpenseList';
import { Expense } from './types';
import { expenseApi } from './services/api';

type Tab = 'dashboard' | 'expenses' | 'add';

function App() {
    const [activeTab, setActiveTab] = useState<Tab>('dashboard');
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);

    const fetchExpenses = useCallback(async () => {
        setLoading(true);
        try {
            const data = await expenseApi.getAll();
            setExpenses(data);
        } catch {
            console.error('Failed to fetch expenses');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses, refreshKey]);

    const handleDataChange = () => {
        setRefreshKey(k => k + 1);
    };

    return (
        <div className="app">
            {/* Header */}
            <header className="app-header">
                <div className="header-content">
                    <div className="logo">
                        <span className="logo-icon">💸</span>
                        <h1>Expense Manager</h1>
                    </div>
                    <p className="header-subtitle">Track, categorize, and analyze your spending</p>
                </div>
            </header>

            {/* Navigation */}
            <nav className="app-nav">
                <div className="nav-content">
                    <button
                        id="tab-dashboard"
                        className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <span className="tab-icon">📊</span>
                        Dashboard
                    </button>
                    <button
                        id="tab-expenses"
                        className={`nav-tab ${activeTab === 'expenses' ? 'active' : ''}`}
                        onClick={() => setActiveTab('expenses')}
                    >
                        <span className="tab-icon">📋</span>
                        Expenses
                    </button>
                    <button
                        id="tab-add"
                        className={`nav-tab ${activeTab === 'add' ? 'active' : ''}`}
                        onClick={() => setActiveTab('add')}
                    >
                        <span className="tab-icon">➕</span>
                        Add New
                    </button>
                </div>
            </nav>

            {/* Content */}
            <main className="app-main">
                <div className="main-content">
                    {activeTab === 'dashboard' && <Dashboard key={refreshKey} />}
                    {activeTab === 'expenses' && (
                        <ExpenseList expenses={expenses} loading={loading} />
                    )}
                    {activeTab === 'add' && (
                        <div className="add-section">
                            <ExpenseForm onExpenseAdded={handleDataChange} />
                            <CsvUpload onUploadComplete={handleDataChange} />
                        </div>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="app-footer">
                <p>Mini Expense Manager &copy; 2026 &mdash; Built with React, Spring Boot & PostgreSQL</p>
            </footer>
        </div>
    );
}

export default App;
