import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../services/api";
import FinancialRecommendations from "../components/FinancialRecommendations";
import { DonutChart } from "../components/Charts";

function Dashboard() {
    const navigate = useNavigate();
    const [expenses, setExpenses] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [loading, setLoading] = useState(true);
    const [analyticsLoading, setAnalyticsLoading] = useState(true);
    const [error, setError] = useState("");
    const [analyticsError, setAnalyticsError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/");
            return;
        }
        fetchExpenses();
        fetchAnalytics();
    }, [month]);

    const fetchExpenses = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await apiRequest("/expenses");
            setExpenses(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Unable to load expenses.");
            if (err.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchAnalytics = async () => {
        try {
            setAnalyticsLoading(true);
            setAnalyticsError("");
            const data = await apiRequest(`/analytics?month=${month}`);
            setAnalytics(data);
        } catch (err) {
            setAnalyticsError(err.message || "Unable to load financial summary.");
            if (err.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
            }
        } finally {
            setAnalyticsLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this expense?")) return;
        try {
            setDeletingId(id);
            setError("");
            await apiRequest(`/expenses/${id}`, { method: "DELETE" });
            setExpenses((current) => current.filter((expense) => expense.id !== id));
            await fetchAnalytics();
        } catch (err) {
            setError(err.message || "Unable to delete expense.");
        } finally {
            setDeletingId(null);
        }
    };

    const recentExpenses = useMemo(() => [...expenses]
        .sort((a, b) => new Date(b.expense_date || 0) - new Date(a.expense_date || 0))
        .slice(0, 5), [expenses]);

    const categoryChartData = useMemo(() => Object.entries(
        expenses.reduce((groups, expense) => {
            const category = expense.category || "Other";
            groups[category] = (groups[category] || 0) + Number(expense.amount || 0);
            return groups;
        }, {})
    ).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value })), [expenses]);

    const totalAmount = expenses.reduce((total, expense) => total + Number(expense.amount || 0), 0);
    const formatCurrency = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const budgetUsage = Number(analytics?.budget_usage_percentage || 0);
    const safeBudgetUsage = Math.max(0, Math.min(100, budgetUsage));

    // A negative "remaining" value is misleading when the user has not
    // defined any income or budget yet. In that case there is no baseline
    // from which a balance can be calculated, so show zero instead.
    const hasIncome = Number(analytics?.income || 0) > 0;
    const hasBudget = Number(analytics?.budget || 0) > 0;
    const hasFinancialBaseline = hasIncome || hasBudget;
    const rawRemaining = Number(analytics?.remaining || 0);
    const displayRemaining = hasFinancialBaseline ? Math.max(0, rawRemaining) : 0;
    const remainingLabel = hasFinancialBaseline
        ? "Available after spending"
        : "Set income or budget to calculate";

    return (
        <main className="dashboard dashboard-container">
            <section className="dashboard-intro page-hero">
                <div>
                    <span className="section-label">YOUR MONEY AT A GLANCE</span>
                    <h2>Financial Dashboard</h2>
                    <p>See the important numbers first, then dive deeper when you need to.</p>
                </div>
                <div className="dashboard-month-selector">
                    <label htmlFor="financial-month">Financial Month</label>
                    <input id="financial-month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
                </div>
            </section>

            {analyticsLoading && <div className="dashboard-loading modern-card"><p>Refreshing your financial snapshot...</p></div>}
            {!analyticsLoading && analyticsError && <p className="error-message">{analyticsError}</p>}

            {!analyticsLoading && analytics && !analyticsError && (
                <>
                    <section className="financial-summary">
                        <div className="summary-card summary-income"><div className="summary-card-icon">₹</div><div><span>Monthly Income</span><strong>{formatCurrency(analytics.income)}</strong><small>Money coming in</small></div></div>
                        <div className="summary-card summary-expense"><div className="summary-card-icon">↓</div><div><span>Total Expenses</span><strong>{formatCurrency(analytics.total_expenses)}</strong><small>Money spent this month</small></div></div>
                        <div className="summary-card summary-savings"><div className="summary-card-icon">◎</div><div><span>Goal Contributions</span><strong>{formatCurrency(analytics.goal_contributions)}</strong><small>Moving toward goals</small></div></div>
                        <div className="summary-card summary-remaining"><div className="summary-card-icon">✓</div><div><span>Remaining Balance</span><strong>{formatCurrency(displayRemaining)}</strong><small>{remainingLabel}</small></div></div>
                    </section>

                    <section className="budget-summary modern-card">
                        <div className="budget-header"><div><span className="section-label">MONTHLY BUDGET</span><h3>{formatCurrency(analytics.budget)}</h3></div><div className="budget-percentage"><span>Used</span><strong>{budgetUsage.toFixed(1)}%</strong></div></div>
                        <div className="budget-progress-container"><div className="budget-progress-bar" style={{ width: `${safeBudgetUsage}%` }} /></div>
                        <div className="budget-footer"><span>{formatCurrency(analytics.total_expenses)} spent</span><span className="budget-status">{analytics.status || "On track"}</span></div>
                    </section>

                    <section className="dashboard-chart-grid">
                        <div className="modern-card chart-card">
                            <div className="card-heading"><div><span className="section-label">SPENDING BREAKDOWN</span><h3>Where your money goes</h3></div><button className="text-button" onClick={() => navigate("/analytics")}>View analytics →</button></div>
                            <DonutChart data={categoryChartData} centerLabel="Expenses" centerValue={formatCurrency(analytics.total_expenses)} />
                        </div>
                        <div className="modern-card dashboard-focus-card">
                            <div className="card-heading"><div><span className="section-label">FINANCIAL HEALTH</span><h3>Monthly snapshot</h3></div><span className="status-pill">{analytics.status || "On track"}</span></div>
                            <div className="focus-metric"><span>Budget remaining</span><strong>{formatCurrency(displayRemaining)}</strong></div>
                            <div className="mini-metric-list"><div><span>Income</span><strong>{formatCurrency(analytics.income)}</strong></div><div><span>Spent</span><strong>{formatCurrency(analytics.total_expenses)}</strong></div><div><span>Budget used</span><strong>{budgetUsage.toFixed(0)}%</strong></div></div>
                        </div>
                    </section>
                </>
            )}

            <FinancialRecommendations month={month} />

            {!loading && !error && (
                <section className="recent-expenses-card modern-card">
                    <div className="card-heading recent-heading">
                        <div><span className="section-label">ACTIVITY</span><h3>Recent Expenses</h3><p>Your five latest transactions.</p></div>
                        <button className="outline-button" onClick={() => navigate("/expenses")}>Show All <span>→</span></button>
                    </div>

                    {recentExpenses.length === 0 ? (
                        <div className="empty-state compact-empty"><div className="empty-icon">₹</div><h3>No expenses yet</h3><p>Start tracking your spending to see your activity here.</p><button className="primary-button" onClick={() => navigate("/add-expense")}>+ Add Expense</button></div>
                    ) : (
                        <div className="recent-expense-list">
                            {recentExpenses.map((expense) => (
                                <div className="recent-expense-row" key={expense.id}>
                                    <div className="recent-expense-icon">{String(expense.category || "O").charAt(0).toUpperCase()}</div>
                                    <div className="recent-expense-main"><strong>{expense.title || "Untitled expense"}</strong><span>{expense.category || "Other"} • {expense.expense_date || "No date"}</span></div>
                                    <strong className="recent-expense-amount">-{formatCurrency(expense.amount)}</strong>
                                    <div className="recent-expense-actions"><button className="edit-button" onClick={() => navigate(`/edit-expense/${expense.id}`)}>Edit</button><button className="delete-button" onClick={() => handleDelete(expense.id)} disabled={deletingId === expense.id}>{deletingId === expense.id ? "..." : "Delete"}</button></div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {!loading && error && <p className="error-message">{error}</p>}

            <section className="dashboard-bottom-stats">
                <div className="overview-card modern-card"><span>Total tracked expenses</span><strong>{expenses.length}</strong><small>Across your account</small></div>
                <div className="overview-card modern-card"><span>Total recorded spending</span><strong>{formatCurrency(totalAmount)}</strong><small>All-time expense total</small></div>
                <button className="dashboard-feature-card" onClick={() => navigate("/spending-streak")}><span>⚡</span><div><strong>Keep your streak alive</strong><small>Turn consistent tracking into a habit.</small></div><b>→</b></button>
            </section>
        </main>
    );
}

export default Dashboard;
