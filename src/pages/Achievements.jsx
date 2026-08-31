import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";
import { ProgressRing } from "../components/Charts";

function Achievements() {
    const navigate = useNavigate();

    const [achievements, setAchievements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =========================================
    // Load Achievements
    // =========================================

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        fetchAchievements();
    }, []);

    // =========================================
    // Fetch Achievements
    // =========================================

    const fetchAchievements = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest(
                "/achievements"
            );

            setAchievements(
                Array.isArray(data) ? data : []
            );

        } catch (error) {
            console.error(
                "Failed to fetch achievements:",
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
    // Achievement Statistics
    // =========================================

    const totalAchievements =
        achievements.length;

    const unlockedAchievements =
        achievements.filter(
            (achievement) =>
                achievement.unlocked
        ).length;

    const lockedAchievements =
        totalAchievements -
        unlockedAchievements;

    const completionPercentage =
        totalAchievements > 0
            ? Math.round(
                  (unlockedAchievements /
                      totalAchievements) *
                      100
              )
            : 0;

    // =========================================
    // Loading
    // =========================================

    if (loading) {
        return (
            <div className="dashboard-page">

                <main className="dashboard dashboard-container">

                    <div className="dashboard-loading">

                        <p>
                            Loading achievements...
                        </p>

                    </div>

                </main>

            </div>
        );
    }

    // =========================================
    // Error
    // =========================================

    if (error) {
        return (
            <div className="dashboard-page">

                <main className="dashboard dashboard-container">

                    <div className="error-message">

                        <p>
                            {error}
                        </p>

                        <button
                            onClick={fetchAchievements}
                        >
                            Try Again
                        </button>

                    </div>

                </main>

            </div>
        );
    }

    // =========================================
    // Render
    // =========================================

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
                {/* Heading */}
                {/* ================================= */}

                <section className="dashboard-intro">

                    <div>

                        <h2>
                            Achievements
                        </h2>

                        <p>
                            Complete financial activities
                            and unlock achievements.
                        </p>

                    </div>

                </section>


                {/* ================================= */}
                {/* Achievement Summary */}
                {/* ================================= */}

                <section className="achievement-summary">

                    <div className="achievement-summary-card">

                        <span>
                            🏆
                        </span>

                        <div>

                            <small>
                                Unlocked
                            </small>

                            <strong>
                                {unlockedAchievements}
                            </strong>

                        </div>

                    </div>


                    <div className="achievement-summary-card">

                        <span>
                            🔒
                        </span>

                        <div>

                            <small>
                                Remaining
                            </small>

                            <strong>
                                {lockedAchievements}
                            </strong>

                        </div>

                    </div>


                    <div className="achievement-summary-card">

                        <span>
                            🎯
                        </span>

                        <div>

                            <small>
                                Total Achievements
                            </small>

                            <strong>
                                {totalAchievements}
                            </strong>

                        </div>

                    </div>


                    <div className="achievement-summary-card">

                        <span>
                            📈
                        </span>

                        <div>

                            <small>
                                Completion
                            </small>

                            <strong>
                                {completionPercentage}%
                            </strong>

                        </div>

                    </div>

                </section>


                {/* ================================= */}
                {/* Achievement Progress */}
                {/* ================================= */}

                {totalAchievements > 0 && (

                    <section className="achievement-progress">

                        <div className="achievement-progress-ring">
                            <ProgressRing percentage={completionPercentage} label="complete" />
                        </div>

                        <div className="achievement-progress-content">
                        <div className="achievement-progress-header">

                            <div>

                                <span>
                                    Achievement Progress
                                </span>

                                <strong>
                                    {unlockedAchievements}{" "}
                                    of{" "}
                                    {totalAchievements}
                                </strong>

                            </div>

                            <span>
                                {completionPercentage}%
                            </span>

                        </div>


                        <div className="achievement-progress-container">

                            <div
                                className="achievement-progress-bar"
                                style={{
                                    width:
                                        `${completionPercentage}%`
                                }}
                            />

                        </div>
                        </div>

                    </section>

                )}


                {/* ================================= */}
                {/* No Achievements */}
                {/* ================================= */}

                {achievements.length === 0 && (

                    <div className="empty-achievements">

                        <div className="empty-achievements-icon">
                            🏆
                        </div>

                        <h3>
                            No achievements available
                        </h3>

                        <p>
                            Achievements will appear here
                            when they are available.
                        </p>

                    </div>

                )}


                {/* ================================= */}
                {/* Achievement Grid */}
                {/* ================================= */}

                {achievements.length > 0 && (

                    <section className="achievements-grid">

                        {achievements.map(
                            (achievement) => (

                                <div
                                    key={
                                        achievement.id
                                    }
                                    className={`achievement-card ${
                                        achievement.unlocked
                                            ? "achievement-unlocked"
                                            : "achievement-locked"
                                    }`}
                                >

                                    {/* ================================= */}
                                    {/* Achievement Icon */}
                                    {/* ================================= */}

                                    <div className="achievement-icon">

                                        {achievement.icon}

                                    </div>


                                    {/* ================================= */}
                                    {/* Achievement Content */}
                                    {/* ================================= */}

                                    <div className="achievement-content">

                                        <h3>
                                            {
                                                achievement.name
                                            }
                                        </h3>


                                        <p>
                                            {
                                                achievement.description
                                            }
                                        </p>


                                        {/* ================================= */}
                                        {/* Requirement */}
                                        {/* ================================= */}

                                        <span className="achievement-requirement">

                                            Requirement:{" "}

                                            {
                                                achievement.requirement_value
                                            }

                                        </span>


                                        {/* ================================= */}
                                        {/* Status */}
                                        {/* ================================= */}

                                        {achievement.unlocked ? (

                                            <div className="achievement-status unlocked">

                                                <span>
                                                    ✓
                                                </span>

                                                <div>

                                                    <strong>
                                                        Unlocked
                                                    </strong>

                                                    {achievement.unlocked_at && (

                                                        <small>
                                                            Unlocked on:{" "}
                                                            {
                                                                achievement.unlocked_at
                                                            }
                                                        </small>

                                                    )}

                                                </div>

                                            </div>

                                        ) : (

                                            <div className="achievement-status locked">

                                                <span>
                                                    🔒
                                                </span>

                                                <strong>
                                                    Locked
                                                </strong>

                                            </div>

                                        )}

                                    </div>

                                </div>

                            )
                        )}

                    </section>

                )}

            </main>

        </div>
    );
}

export default Achievements;