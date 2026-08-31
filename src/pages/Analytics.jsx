import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";
import { DonutChart, BarChart } from "../components/Charts";

function Analytics() {
    const navigate = useNavigate();

    const [month, setMonth] = useState(() => {
        const now = new Date();

        return `${now.getFullYear()}-${String(
            now.getMonth() + 1
        ).padStart(2, "0")}`;
    });

    const [analytics, setAnalytics] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const loadAnalytics = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest(
                `/analytics?month=${month}`
            );

            setAnalytics(data);

        } catch (error) {
            console.error(
                "Failed to load analytics:",
                error
            );

            setError(error.message);

            if (error.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
            }

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const token =
            localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        loadAnalytics();
    }, [month]);

    return (
        <div>

            <header className="dashboard-header">

                <h1>Expense Tracker</h1>

                <button
                    onClick={() =>
                        navigate("/dashboard")
                    }
                >
                    Dashboard
                </button>

            </header>

            <main className="dashboard analytics-page">

                <div className="analytics-title">

                    <div>
                        <h2>Financial Analytics</h2>

                        <p>
                            Track your income, expenses and
                            monthly budget.
                        </p>
                    </div>

                    <div className="analytics-month-selector">

                        <label>
                            Month
                        </label>

                        <input
                            type="month"
                            value={month}
                            onChange={(event) =>
                                setMonth(event.target.value)
                            }
                        />

                    </div>

                </div>

                {loading && (
                    <p>Loading analytics...</p>
                )}

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                {analytics && !loading && (

                    <>

                        <div className="analytics-summary">

                            <div className="analytics-card">
                                <h3>Income</h3>
                                <p>
                                    ₹{Number(
                                        analytics.income || 0
                                    ).toFixed(2)}
                                </p>
                            </div>

                            <div className="analytics-card">
                                <h3>Expenses</h3>
                                <p>
                                    ₹{Number(
                                        analytics.total_expenses || 0
                                    ).toFixed(2)}
                                </p>
                            </div>

                            <div className="analytics-card">
                                <h3>Budget</h3>
                                <p>
                                    ₹{Number(
                                        analytics.budget || 0
                                    ).toFixed(2)}
                                </p>
                            </div>

                            <div className="analytics-card">
                                <h3>Remaining</h3>
                                <p>
                                    ₹{Number(
                                        analytics.remaining || 0
                                    ).toFixed(2)}
                                </p>
                            </div>

                        </div>


                        <div className="analytics-budget">

                            <h3>
                                Budget Usage
                            </h3>

                            <p>
                                {Number(
                                    analytics.budget_usage_percentage || 0
                                ).toFixed(2)}
                                %
                            </p>

                            <div className="analytics-progress">

                                <div
                                    className="analytics-progress-bar"
                                    style={{
                                        width: `${Math.min(
                                            Number(
                                                analytics.budget_usage_percentage || 0
                                            ),
                                            100
                                        )}%`
                                    }}
                                />

                            </div>

                            <p>
                                Status: {analytics.status}
                            </p>

                        </div>


                        <div className="analytics-categories">

                            <h3>
                                Category-wise Spending
                            </h3>

                            {analytics.category_wise &&
                                analytics.category_wise.length > 0 ? (

                                analytics.category_wise.map(
                                    (item, index) => (

                                        <div
                                            className="analytics-category-row"
                                            key={index}
                                        >

                                            <span className="analytics-category-name">
                                                {item.category}
                                            </span>

                                            <span className="analytics-category-amount">
                                                ₹{Number(
                                                    item.amount || 0
                                                ).toFixed(2)}
                                            </span>

                                        </div>

                                    )
                                )

                            ) : (

                                <p>
                                    No expenses for this month.
                                </p>

                            )}

                        </div>

                        <section className="analytics-chart-grid">
                            <div className="modern-card chart-card">
                                <div className="card-heading">
                                    <div>
                                        <span className="section-label">Composition</span>
                                        <h3>Spending by category</h3>
                                    </div>
                                </div>
                                <DonutChart
                                    data={(analytics.category_wise || []).map((item) => ({
                                        label: item.category,
                                        value: Number(item.amount || 0)
                                    }))}
                                    centerLabel="Spent"
                                    centerValue={`₹${Number(analytics.total_expenses || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
                                />
                            </div>

                            <div className="modern-card chart-card">
                                <div className="card-heading">
                                    <div>
                                        <span className="section-label">Comparison</span>
                                        <h3>Category spending</h3>
                                    </div>
                                </div>
                                <BarChart
                                    data={(analytics.category_wise || []).map((item) => ({
                                        label: item.category,
                                        value: Number(item.amount || 0)
                                    }))}
                                />
                            </div>
                        </section>

                    </>

                )}

            </main>

        </div>
    );
}

export default Analytics;