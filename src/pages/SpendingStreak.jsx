import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";

function SpendingStreak() {
    const navigate = useNavigate();

    const [streak, setStreak] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [updating, setUpdating] = useState(false);
    const [success, setSuccess] = useState("");

    // =========================================
    // Load Spending Streak
    // =========================================

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        fetchStreak();
    }, []);

    // =========================================
    // Fetch Streak
    // =========================================

    const fetchStreak = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest(
                "/spending-streak"
            );

            setStreak(data);

        } catch (error) {
            console.error(
                "Failed to fetch spending streak:",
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

    // =========================================
    // Update Spending Streak
    // =========================================

    const updateStreak = async () => {
        if (!streak) {
            return;
        }

        try {
            setUpdating(true);
            setError("");
            setSuccess("");

            const data = await apiRequest(
                "/spending-streak",
                {
                    method: "POST",
                    body: JSON.stringify({
                        current_streak:
                            Number(
                                streak.current_streak
                            ),

                        longest_streak:
                            Number(
                                streak.longest_streak
                            ),

                        last_activity_date:
                            streak.last_activity_date,

                        total_active_days:
                            Number(
                                streak.total_active_days
                            )
                    })
                }
            );

            setStreak((current) => ({
                ...current,
                current_streak:
                    data.current_streak,

                longest_streak:
                    data.longest_streak,

                last_activity_date:
                    data.last_activity_date,

                total_active_days:
                    data.total_active_days
            }));

            setSuccess(
                "Spending streak updated successfully."
            );

        } catch (error) {
            console.error(
                "Failed to update spending streak:",
                error
            );

            setError(error.message);

            if (error.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
            }

        } finally {
            setUpdating(false);
        }
    };

    // =========================================
    // Format Date
    // =========================================

    const formatDate = (date) => {
        if (!date) {
            return "-";
        }

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    };

    // =========================================
    // Loading
    // =========================================

    if (loading) {
        return (
            <div className="dashboard-page">

                <header className="dashboard-header">

                    <div className="dashboard-header-brand">
                        <h1>Expense Tracker</h1>
                        <span>Personal Finance</span>
                    </div>

                    <div className="dashboard-nav">

                        <button
                            onClick={() =>
                                navigate("/dashboard")
                            }
                        >
                            Dashboard
                        </button>

                    </div>

                </header>

                <main className="dashboard dashboard-container">

                    <div className="dashboard-loading">
                        <p>
                            Loading spending streak...
                        </p>
                    </div>

                </main>

            </div>
        );
    }

    return (
        <div className="dashboard-page">

            {/* ================================= */}
            {/* Header */}
            {/* ================================= */}

            <header className="dashboard-header">

                <div className="dashboard-header-brand">

                    <h1>
                        Expense Tracker
                    </h1>

                    <span>
                        Personal Finance
                    </span>

                </div>

                <div className="dashboard-nav">

                    <button
                        onClick={() =>
                            navigate("/dashboard")
                        }
                    >
                        Dashboard
                    </button>

                </div>

            </header>


            {/* ================================= */}
            {/* Main Content */}
            {/* ================================= */}

            <main className="dashboard dashboard-container">

                {/* ================================= */}
                {/* Page Heading */}
                {/* ================================= */}

                <section className="dashboard-intro">

                    <div>

                        <h2>
                            Spending Streak
                        </h2>

                        <p>
                            Track your financial activity
                            and maintain consistent spending
                            awareness.
                        </p>

                    </div>

                </section>


                {/* ================================= */}
                {/* Error */}
                {/* ================================= */}

                {error && (

                    <p className="error-message">
                        {error}
                    </p>

                )}


                {/* ================================= */}
                {/* Success */}
                {/* ================================= */}

                {success && (

                    <p className="success-message">
                        {success}
                    </p>

                )}


                {streak && !error && (

                    <>

                        {/* ================================= */}
                        {/* Streak Summary */}
                        {/* ================================= */}

                        <section className="financial-summary">

                            {/* Current Streak */}

                            <div className="summary-card summary-income">

                                <div className="summary-card-icon">
                                    🔥
                                </div>

                                <div>

                                    <span>
                                        Current Streak
                                    </span>

                                    <strong>
                                        {
                                            streak.current_streak
                                        }{" "}
                                        days
                                    </strong>

                                </div>

                            </div>


                            {/* Longest Streak */}

                            <div className="summary-card summary-savings">

                                <div className="summary-card-icon">
                                    🏆
                                </div>

                                <div>

                                    <span>
                                        Longest Streak
                                    </span>

                                    <strong>
                                        {
                                            streak.longest_streak
                                        }{" "}
                                        days
                                    </strong>

                                </div>

                            </div>


                            {/* Active Days */}

                            <div className="summary-card summary-remaining">

                                <div className="summary-card-icon">
                                    ✓
                                </div>

                                <div>

                                    <span>
                                        Total Active Days
                                    </span>

                                    <strong>
                                        {
                                            streak.total_active_days
                                        }
                                    </strong>

                                </div>

                            </div>


                            {/* Last Activity */}

                            <div className="summary-card summary-expense">

                                <div className="summary-card-icon">
                                    📅
                                </div>

                                <div>

                                    <span>
                                        Last Activity
                                    </span>

                                    <strong>
                                        {
                                            formatDate(
                                                streak.last_activity_date
                                            )
                                        }
                                    </strong>

                                </div>

                            </div>

                        </section>


                        {/* ================================= */}
                        {/* Streak Details */}
                        {/* ================================= */}

                        <section className="budget-summary">

                            <div className="budget-header">

                                <div>

                                    <span className="section-label">
                                        Spending Activity
                                    </span>

                                    <h3>
                                        Keep Your Streak Going
                                    </h3>

                                </div>

                                <div className="budget-percentage">

                                    <span>
                                        Current Streak
                                    </span>

                                    <strong>
                                        {
                                            streak.current_streak
                                        }{" "}
                                        days
                                    </strong>

                                </div>

                            </div>


                            <div className="budget-progress-container">

                                <div
                                    className="budget-progress-bar"
                                    style={{
                                        width:
                                            `${
                                                streak.longest_streak > 0
                                                    ? Math.min(
                                                        100,
                                                        (
                                                            streak.current_streak /
                                                            streak.longest_streak
                                                        ) * 100
                                                    )
                                                    : 0
                                            }%`
                                    }}
                                />

                            </div>


                            <div className="budget-footer">

                                <span>
                                    Best:{" "}
                                    {
                                        streak.longest_streak
                                    }{" "}
                                    days
                                </span>

                                <span className="budget-status">
                                    {
                                        streak.current_streak ===
                                        streak.longest_streak &&
                                        streak.longest_streak > 0
                                            ? "Personal Best!"
                                            : "Keep going!"
                                    }
                                </span>

                            </div>

                        </section>


                        {/* ================================= */}
                        {/* Update Section */}
                        {/* ================================= */}

                        <section className="expenses-section">

                            <div className="expenses-section-header">

                                <div>

                                    <h3>
                                        Streak Information
                                    </h3>

                                    <p>
                                        Your spending activity
                                        statistics.
                                    </p>

                                </div>

                                <button
                                    className="add-expense-small"
                                    onClick={
                                        updateStreak
                                    }
                                    disabled={
                                        updating
                                    }
                                >
                                    {updating
                                        ? "Updating..."
                                        : "Update Streak"}
                                </button>

                            </div>


                            <div className="expense-overview">

                                <div className="overview-card">

                                    <span>
                                        Current Streak
                                    </span>

                                    <strong>
                                        {
                                            streak.current_streak
                                        }{" "}
                                        days
                                    </strong>

                                </div>


                                <div className="overview-card">

                                    <span>
                                        Longest Streak
                                    </span>

                                    <strong>
                                        {
                                            streak.longest_streak
                                        }{" "}
                                        days
                                    </strong>

                                </div>


                                <div className="overview-card">

                                    <span>
                                        Total Active Days
                                    </span>

                                    <strong>
                                        {
                                            streak.total_active_days
                                        }
                                    </strong>

                                </div>


                                <div className="overview-card">

                                    <span>
                                        Last Activity
                                    </span>

                                    <strong>
                                        {
                                            formatDate(
                                                streak.last_activity_date
                                            )
                                        }
                                    </strong>

                                </div>

                            </div>

                        </section>

                    </>

                )}

            </main>

        </div>
    );
}

export default SpendingStreak;