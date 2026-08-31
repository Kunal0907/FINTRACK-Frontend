import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";

function Insights() {
    const navigate = useNavigate();

    const [month, setMonth] = useState(() => {
        const now = new Date();

        return `${now.getFullYear()}-${String(
            now.getMonth() + 1
        ).padStart(2, "0")}`;
    });

    const [insights, setInsights] = useState([]);
    const [spendingAnalysis, setSpendingAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const loadInsights = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest(
                `/insights?month=${month}`
            );

            setInsights(data.insights || []);
            setSpendingAnalysis(data.spending_analysis || null);

        } catch (error) {
            console.error(
                "Failed to load insights:",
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

        loadInsights();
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

            <main className="dashboard insights-page">

                <div className="insights-title">

                    <div>
                        <h2>Financial Insights</h2>

                        <p>
                            Understand your spending and
                            improve your savings.
                        </p>
                    </div>

                    <div className="month-selector">

                        <label>
                            Month
                        </label>

                        <input
                            type="month"
                            value={month}
                            onChange={(event) =>
                                setMonth(
                                    event.target.value
                                )
                            }
                        />

                    </div>

                </div>

                {loading && (
                    <div className="insights-loading">
                        <p>
                            Analyzing your finances...
                        </p>
                    </div>
                )}

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                {!loading &&
                    !error &&
                    insights.length === 0 && (

                        <div className="no-insights">

                            <h3>
                                No insights available
                            </h3>

                            <p>
                                Add income and expenses for
                                this month to get personalized
                                financial suggestions.
                            </p>

                        </div>
                    )}

                {!loading && !error && (
                    <>
                        {/* ---------------------------------------
            Spending Analysis
        --------------------------------------- */}

                        {spendingAnalysis && (
                            <div className="spending-analysis-card">

                                <div className="insight-card-header">

                                    <h3>
                                        Spending Analysis
                                    </h3>

                                    <span>
                                        {spendingAnalysis.transaction_count} Transactions
                                    </span>

                                </div>

                                <div className="spending-analysis-grid">

                                    <div className="spending-stat">

                                        <span>
                                            Total Spending
                                        </span>

                                        <strong>
                                            ₹
                                            {Number(
                                                spendingAnalysis.total_spending
                                            ).toFixed(2)}
                                        </strong>

                                    </div>

                                    <div className="spending-stat">

                                        <span>
                                            Highest Category
                                        </span>

                                        <strong>
                                            {spendingAnalysis.highest_category ||
                                                "No spending"}
                                        </strong>

                                    </div>

                                    <div className="spending-stat">

                                        <span>
                                            Category Amount
                                        </span>

                                        <strong>
                                            ₹
                                            {Number(
                                                spendingAnalysis.highest_category_amount
                                            ).toFixed(2)}
                                        </strong>

                                    </div>

                                    <div className="spending-stat">

                                        <span>
                                            Average Daily Spending
                                        </span>

                                        <strong>
                                            ₹
                                            {Number(
                                                spendingAnalysis.average_daily_spending
                                            ).toFixed(2)}
                                        </strong>

                                    </div>

                                </div>

                            </div>
                        )}

                        {/* ---------------------------------------
            Existing Financial Insights
        --------------------------------------- */}

                        {insights.length > 0 ? (

                            <div className="insights-grid">

                                {insights.map(
                                    (insight, index) => {

                                        const type =
                                            insight.type.toLowerCase();

                                        return (
                                            <div
                                                key={index}
                                                className={`insight-card insight-${type}`}
                                            >

                                                <div className="insight-card-header">

                                                    <h3>
                                                        {insight.category}
                                                    </h3>

                                                    <span>
                                                        {insight.type}
                                                    </span>

                                                </div>

                                                <p className="insight-message">
                                                    {insight.message}
                                                </p>

                                                {insight.amount > 0 && (

                                                    <div className="insight-amount">

                                                        ₹
                                                        {Number(
                                                            insight.amount
                                                        ).toFixed(2)}

                                                    </div>

                                                )}

                                            </div>
                                        );
                                    }
                                )}

                            </div>

                        ) : (

                            <div className="no-insights">

                                <h3>
                                    No insights available
                                </h3>

                                <p>
                                    Add income and expenses for
                                    this month to get personalized
                                    financial suggestions.
                                </p>

                            </div>

                        )}

                    </>
                )}
            </main>

        </div>
    );
}

export default Insights;