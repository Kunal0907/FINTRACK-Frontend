import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";

function FinancialPlanning() {
    const navigate = useNavigate();

    const [income, setIncome] = useState("");
    const [budget, setBudget] = useState("");

    const [incomeSource, setIncomeSource] =
        useState("Salary");

    const [description, setDescription] =
        useState("");

    const [month, setMonth] =
        useState(
            new Date().toISOString().slice(0, 7) + "-01"
        );

    const [loading, setLoading] =
        useState(false);

    const [loadingData, setLoadingData] =
        useState(true);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");


    // =========================================
    // Load existing financial data
    // =========================================

    useEffect(() => {

        const token =
            localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        loadFinancialData();

    }, [month]);


    const loadFinancialData = async () => {

        try {

            setLoadingData(true);
            setError("");
            setSuccess("");

            const incomeData =
                await apiRequest(
                    `/income?month=${month}`
                );

            const budgetData =
                await apiRequest(
                    `/budget?month=${month}`
                );


            // ---------------------------------
            // Set existing income
            // ---------------------------------

            if (
                incomeData &&
                incomeData.amount > 0
            ) {
                setIncome(
                    incomeData.amount
                );
            } else {
                setIncome("");
            }


            // ---------------------------------
            // Set existing budget
            // ---------------------------------

            if (
                budgetData &&
                budgetData.amount > 0
            ) {
                setBudget(
                    budgetData.amount
                );
            } else {
                setBudget("");
            }

        } catch (error) {

            console.error(
                "Failed to load financial data:",
                error
            );

            setError(error.message);

            if (error.status === 401) {

                localStorage.removeItem(
                    "token"
                );

                navigate("/");
            }

        } finally {

            setLoadingData(false);
        }
    };


    // =========================================
    // Save financial data
    // =========================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");


        // ---------------------------------
        // Validation
        // ---------------------------------

        if (!income || !budget) {

            setError(
                "Please enter both income and budget."
            );

            return;
        }


        if (
            Number(income) <= 0 ||
            Number(budget) <= 0
        ) {

            setError(
                "Income and budget must be greater than 0."
            );

            return;
        }


        if (
            Number(budget) > Number(income)
        ) {

            setError(
                "Budget should not be greater than your income."
            );

            return;
        }


        try {

            setLoading(true);


            // ---------------------------------
            // Add income
            // ---------------------------------

            await apiRequest("/income", {

                method: "POST",

                body: JSON.stringify({

                    amount:
                        Number(income),

                    income_month:
                        month,

                    source:
                        incomeSource,

                    description:
                        description
                })
            });


            // ---------------------------------
            // Add budget
            // ---------------------------------

            await apiRequest("/budget", {

                method: "POST",

                body: JSON.stringify({

                    amount:
                        Number(budget),

                    budget_month:
                        month
                })
            });


            setSuccess(
                "Income and budget saved successfully."
            );


            // Reload values

            await loadFinancialData();

        } catch (error) {

            console.error(
                "Failed to save financial information:",
                error
            );

            setError(error.message);


            if (error.status === 401) {

                localStorage.removeItem(
                    "token"
                );

                navigate("/");
            }

        } finally {

            setLoading(false);
        }
    };


    // =========================================
    // Render
    // =========================================

    return (

        <div>

            {/* Header */}

            <header className="dashboard-header">

                <h1>
                    Expense Tracker
                </h1>

                <button
                    onClick={() =>
                        navigate("/dashboard")
                    }
                >
                    Dashboard
                </button>

            </header>


            {/* Main */}

            <main
                className=
                    "dashboard financial-planning-page"
            >

                <h2>
                    Financial Planning
                </h2>

                <p className="financial-description">

                    Set your monthly income and
                    spending budget to help us
                    understand your financial goals.

                </p>


                {/* Loading */}

                {loadingData && (

                    <p>
                        Loading financial data...
                    </p>

                )}


                {/* Error */}

                {!loadingData && error && (

                    <p className="error-message">
                        {error}
                    </p>

                )}


                {/* Success */}

                {success && (

                    <p className="success-message">
                        {success}
                    </p>

                )}


                {!loadingData && (

                    <form
                        onSubmit={handleSubmit}
                        className="financial-form"
                    >

                        {/* Month */}

                        <div>

                            <label>
                                Month
                            </label>

                            <input
                                type="date"
                                value={month}
                                onChange={(event) =>
                                    setMonth(
                                        event.target.value
                                    )
                                }
                            />

                        </div>


                        {/* Income */}

                        <div>

                            <label>
                                Monthly Income
                            </label>

                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={income}
                                onChange={(event) =>
                                    setIncome(
                                        event.target.value
                                    )
                                }
                                placeholder="e.g. 60000"
                            />

                        </div>


                        {/* Source */}

                        <div>

                            <label>
                                Income Source
                            </label>

                            <select
                                value={incomeSource}
                                onChange={(event) =>
                                    setIncomeSource(
                                        event.target.value
                                    )
                                }
                            >

                                <option value="Salary">
                                    Salary
                                </option>

                                <option value="Business">
                                    Business
                                </option>

                                <option value="Freelance">
                                    Freelance
                                </option>

                                <option value="Investment">
                                    Investment
                                </option>

                                <option value="Other">
                                    Other
                                </option>

                            </select>

                        </div>


                        {/* Description */}

                        <div>

                            <label>
                                Description
                            </label>

                            <textarea
                                value={description}
                                onChange={(event) =>
                                    setDescription(
                                        event.target.value
                                    )
                                }
                                placeholder="Optional"
                            />

                        </div>


                        {/* Budget */}

                        <div>

                            <label>
                                Monthly Budget
                            </label>

                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={budget}
                                onChange={(event) =>
                                    setBudget(
                                        event.target.value
                                    )
                                }
                                placeholder="e.g. 30000"
                            />

                        </div>


                        {/* Submit */}

                        <button
                            type="submit"
                            disabled={loading}
                        >

                            {loading
                                ? "Saving..."
                                : "Save Financial Plan"}

                        </button>

                    </form>

                )}

            </main>

        </div>
    );
}

export default FinancialPlanning;