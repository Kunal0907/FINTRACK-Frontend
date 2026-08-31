import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../services/api";

function AllExpenses() {
    const navigate = useNavigate();
    const [expenses, setExpenses] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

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

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/");
            return;
        }
        fetchExpenses();
    }, []);

    const filteredExpenses = useMemo(() => {
        const query = search.trim().toLowerCase();
        return [...expenses]
            .sort((a, b) => new Date(b.expense_date || 0) - new Date(a.expense_date || 0))
            .filter((expense) => !query || String(expense.title || "").toLowerCase().includes(query));
    }, [expenses, search]);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this expense?")) return;
        try {
            setDeletingId(id);
            await apiRequest(`/expenses/${id}`, { method: "DELETE" });
            setExpenses((current) => current.filter((expense) => expense.id !== id));
        } catch (err) {
            setError(err.message || "Unable to delete expense.");
        } finally {
            setDeletingId(null);
        }
    };

    const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
        <main className="all-expenses-page">
            <section className="page-hero compact-hero">
                <div>
                    <span className="section-label">TRANSACTIONS</span>
                    <h2>All Expenses</h2>
                    <p>Search your complete expense history by title.</p>
                </div>
                <button className="primary-button" onClick={() => navigate("/add-expense")}>+ Add Expense</button>
            </section>

            <section className="expenses-toolbar">
                <div className="expense-search-box">
                    <span>⌕</span>
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search expense title..." aria-label="Search expenses by title" />
                    {search && <button onClick={() => setSearch("")} aria-label="Clear search">×</button>}
                </div>
                <span className="results-count">{filteredExpenses.length} of {expenses.length} expenses</span>
            </section>

            {error && <p className="error-message">{error}</p>}

            {loading ? (
                <div className="modern-card empty-state">Loading your expenses...</div>
            ) : filteredExpenses.length === 0 ? (
                <div className="modern-card empty-state">
                    <div className="empty-icon">₹</div>
                    <h3>{search ? "No expenses found" : "No expenses yet"}</h3>
                    <p>{search ? "Try another title." : "Add your first expense to start building your history."}</p>
                    {!search && <button className="primary-button" onClick={() => navigate("/add-expense")}>Add Expense</button>}
                </div>
            ) : (
                <section className="all-expenses-card modern-card">
                    <div className="expense-table-wrapper">
                        <table className="expense-table">
                            <thead><tr><th>Title</th><th>Category</th><th>Amount</th><th>Description</th><th>Date</th><th>Actions</th></tr></thead>
                            <tbody>
                                {filteredExpenses.map((expense) => (
                                    <tr key={expense.id}>
                                        <td className="expense-title">{expense.title || "Untitled"}</td>
                                        <td><span className="expense-category">{expense.category || "Other"}</span></td>
                                        <td className="expense-amount">{formatCurrency(expense.amount)}</td>
                                        <td className="expense-description">{expense.description || "—"}</td>
                                        <td>{expense.expense_date || "—"}</td>
                                        <td><div className="expense-actions"><button className="edit-button" onClick={() => navigate(`/edit-expense/${expense.id}`)}>Edit</button><button className="delete-button" onClick={() => handleDelete(expense.id)} disabled={deletingId === expense.id}>{deletingId === expense.id ? "Deleting..." : "Delete"}</button></div></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </main>
    );
}

export default AllExpenses;
