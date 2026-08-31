import { useEffect, useState } from "react";

import apiRequest from "../services/api";

function FinancialRecommendations({ month }) {
    const [recommendations, setRecommendations] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    // =========================================
    // Load Recommendations
    // =========================================

    useEffect(() => {
        fetchRecommendations();
    }, [month]);

    // =========================================
    // Fetch Recommendations
    // =========================================

    const fetchRecommendations = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest(
                `/recommendations?month=${month}`
            );

            setRecommendations(
                data.recommendations || []
            );

        } catch (error) {
            console.error(
                "Failed to fetch recommendations:",
                error
            );

            setError(error.message);

        } finally {
            setLoading(false);
        }
    };

    // =========================================
    // Format Numbers in Recommendation Message
    // =========================================

    const formatRecommendationMessage = (message) => {
        if (!message) {
            return "";
        }

        let formattedMessage = message;

        // -----------------------------------------
        // Format percentages
        // Example:
        // 51.813472% -> 51.81%
        // 97.587500% -> 97.59%
        // -----------------------------------------

        formattedMessage = formattedMessage.replace(
            /(\d+(?:\.\d+)?)%/g,
            (_, value) => {
                const number = Number(value);

                if (Number.isNaN(number)) {
                    return `${value}%`;
                }

                return `${number.toFixed(2)}%`;
            }
        );

        // -----------------------------------------
        // Format rupee amounts
        // Example:
        // ₹2000.000000 -> ₹2,000.00
        // ₹15000.500000 -> ₹15,000.50
        // -----------------------------------------

        formattedMessage = formattedMessage.replace(
            /₹\s*(\d+(?:\.\d+)?)/g,
            (_, value) => {
                const number = Number(value);

                if (Number.isNaN(number)) {
                    return `₹${value}`;
                }

                return `₹${number.toLocaleString(
                    "en-IN",
                    {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    }
                )}`;
            }
        );

        return formattedMessage;
    };

    // =========================================
    // Priority Class
    // =========================================

    const getPriorityClass = (priority) => {
        switch (priority) {
            case "high":
                return "recommendation-high";

            case "medium":
                return "recommendation-medium";

            case "low":
                return "recommendation-low";

            default:
                return "recommendation-medium";
        }
    };

    // =========================================
    // Priority Icon
    // =========================================

    const getPriorityIcon = (priority) => {
        switch (priority) {
            case "high":
                return "⚠";

            case "medium":
                return "💡";

            case "low":
                return "✓";

            default:
                return "💡";
        }
    };

    return (
        <section className="recommendations-section">

            {/* ================================= */}
            {/* Header */}
            {/* ================================= */}

            <div className="recommendations-header">

                <div>

                    <span className="section-label">
                        Financial Recommendations
                    </span>

                    <h3>
                        Smart insights for your money
                    </h3>

                    <p>
                        Personalized suggestions based
                        on your income, spending, budget
                        and savings.
                    </p>

                </div>

            </div>


            {/* ================================= */}
            {/* Loading */}
            {/* ================================= */}

            {loading && (
                <div className="recommendations-loading">

                    <p>
                        Analyzing your finances...
                    </p>

                </div>
            )}


            {/* ================================= */}
            {/* Error */}
            {/* ================================= */}

            {!loading && error && (

                <div className="recommendations-error">

                    <p>
                        {error}
                    </p>

                </div>

            )}


            {/* ================================= */}
            {/* No Recommendations */}
            {/* ================================= */}

            {!loading &&
                !error &&
                recommendations.length === 0 && (

                    <div className="recommendations-empty">

                        <div className="recommendations-empty-icon">
                            ✓
                        </div>

                        <h4>
                            You're doing great!
                        </h4>

                        <p>
                            We don't have any additional
                            recommendations for this month.
                        </p>

                    </div>
                )}


            {/* ================================= */}
            {/* Recommendations */}
            {/* ================================= */}

            {!loading &&
                !error &&
                recommendations.length > 0 && (

                    <div className="recommendations-grid">

                        {recommendations.map(
                            (recommendation) => (

                                <div
                                    key={
                                        recommendation.id
                                    }
                                    className={
                                        `recommendation-card ${getPriorityClass(
                                            recommendation.priority
                                        )
                                        }`
                                    }
                                >

                                    {/* ========================= */}
                                    {/* Recommendation Icon */}
                                    {/* ========================= */}

                                    <div className="recommendation-icon">

                                        {getPriorityIcon(
                                            recommendation.priority
                                        )}

                                    </div>


                                    {/* ========================= */}
                                    {/* Recommendation Content */}
                                    {/* ========================= */}

                                    <div className="recommendation-content">

                                        <div className="recommendation-card-header">

                                            <h4>
                                                {
                                                    recommendation.title
                                                }
                                            </h4>

                                            <span className="recommendation-priority">

                                                {
                                                    recommendation.priority
                                                }

                                            </span>

                                        </div>


                                        <p>

                                            {
                                                formatRecommendationMessage(
                                                    recommendation.message
                                                )
                                            }

                                        </p>

                                    </div>

                                </div>

                            )
                        )}

                    </div>

                )}

        </section>
    );
}

export default FinancialRecommendations;
