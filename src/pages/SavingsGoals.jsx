import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";

function SavingsGoals() {
    const navigate = useNavigate();

    const [goals, setGoals] = useState([]);

    const [goalName, setGoalName] = useState("");
    const [targetAmount, setTargetAmount] = useState("");
    const [targetDate, setTargetDate] = useState("");
    const [description, setDescription] = useState("");

    const [selectedGoal, setSelectedGoal] = useState(null);
    const [contributionAmount, setContributionAmount] = useState("");
    const [contributionDate, setContributionDate] = useState("");
    const [contributionNote, setContributionNote] = useState("");

    const [contributions, setContributions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [savingGoal, setSavingGoal] = useState(false);
    const [savingContribution, setSavingContribution] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        loadGoals();
    }, []);

    const loadGoals = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest("/savings-goals");

            setGoals(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {
            console.error(
                "Failed to load savings goals:",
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

    const handleCreateGoal = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (
            !goalName ||
            !targetAmount ||
            !targetDate
        ) {
            setError(
                "Please fill all required goal fields."
            );
            return;
        }

        if (Number(targetAmount) <= 0) {
            setError(
                "Target amount must be greater than 0."
            );
            return;
        }

        try {
            setSavingGoal(true);

            await apiRequest(
                "/savings-goals",
                {
                    method: "POST",

                    body: JSON.stringify({
                        goal_name: goalName,
                        target_amount:
                            Number(targetAmount),
                        target_date: targetDate,
                        description: description
                    })
                }
            );

            setSuccess(
                "Savings goal created successfully."
            );

            setGoalName("");
            setTargetAmount("");
            setTargetDate("");
            setDescription("");

            await loadGoals();

        } catch (error) {
            console.error(
                "Failed to create savings goal:",
                error
            );

            setError(error.message);

            if (error.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
            }

        } finally {
            setSavingGoal(false);
        }
    };

    const handleSelectGoal = async (goal) => {
        setSelectedGoal(goal);

        setContributionAmount("");
        setContributionDate("");
        setContributionNote("");

        setError("");
        setSuccess("");

        try {
            const data =
                await apiRequest(
                    `/savings-goals/${goal.id}/contributions`
                );

            setContributions(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {
            console.error(
                "Failed to load contributions:",
                error
            );

            setError(error.message);

            if (error.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
            }
        }
    };

    const handleAddContribution = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!selectedGoal) {
            setError(
                "Please select a savings goal."
            );
            return;
        }

        if (
            !contributionAmount ||
            !contributionDate
        ) {
            setError(
                "Please enter contribution amount and date."
            );
            return;
        }

        if (Number(contributionAmount) <= 0) {
            setError(
                "Contribution amount must be greater than 0."
            );
            return;
        }

        try {
            setSavingContribution(true);

            await apiRequest(
                `/savings-goals/${selectedGoal.id}/contributions`,
                {
                    method: "POST",

                    body: JSON.stringify({
                        amount:
                            Number(contributionAmount),

                        contribution_date:
                            contributionDate,

                        note:
                            contributionNote
                    })
                }
            );

            setSuccess(
                "Contribution added successfully."
            );

            setContributionAmount("");
            setContributionDate("");
            setContributionNote("");

            await handleSelectGoal(
                selectedGoal
            );

        } catch (error) {
            console.error(
                "Failed to add contribution:",
                error
            );

            setError(error.message);

            if (error.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
            }

        } finally {
            setSavingContribution(false);
        }
    };

    const calculateProgress = (goal) => {
        const total =
            contributionsForGoal(goal.id);

        if (
            !goal.target_amount ||
            goal.target_amount <= 0
        ) {
            return 0;
        }

        return Math.min(
            (total / Number(goal.target_amount)) *
            100,
            100
        );
    };

    const contributionsForGoal = (goalId) => {
        if (
            selectedGoal &&
            selectedGoal.id === goalId
        ) {
            return contributions.reduce(
                (total, contribution) =>
                    total +
                    Number(
                        contribution.amount || 0
                    ),
                0
            );
        }

        return 0;
    };

    const getTotalSaved = () => {
        return contributions.reduce(
            (total, contribution) =>
                total +
                Number(
                    contribution.amount || 0
                ),
            0
        );
    };

    const getRemainingAmount = () => {
        if (!selectedGoal) {
            return 0;
        }

        return Math.max(
            Number(
                selectedGoal.target_amount
            ) - getTotalSaved(),
            0
        );
    };

    return (
        <div className="savings-page">

            {/* Header */}

            <header className="dashboard-header">

                <h1>
                    Expense Tracker
                </h1>

                <div className="header-buttons">

                    <button
                        onClick={() =>
                            navigate("/dashboard")
                        }
                    >
                        Dashboard
                    </button>

                </div>

            </header>


            <main className="savings-container">

                <h2>
                    Savings Goals
                </h2>

                <p className="page-subtitle">
                    Set financial goals and track your
                    progress towards them.
                </p>


                {/* Messages */}

                {error && (
                    <div className="savings-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="savings-success">
                        {success}
                    </div>
                )}


                {/* Create Goal */}

                <section className="savings-card">

                    <h3>
                        Create New Goal
                    </h3>

                    <form
                        className="goal-form"
                        onSubmit={
                            handleCreateGoal
                        }
                    >

                        <div className="form-group">

                            <label>
                                Goal Name *
                            </label>

                            <input
                                type="text"
                                value={goalName}
                                onChange={(event) =>
                                    setGoalName(
                                        event.target.value
                                    )
                                }
                                placeholder="e.g. New Laptop"
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Target Amount *
                            </label>

                            <input
                                type="number"
                                step="0.01"
                                value={
                                    targetAmount
                                }
                                onChange={(event) =>
                                    setTargetAmount(
                                        event.target.value
                                    )
                                }
                                placeholder="e.g. 80000"
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Target Date *
                            </label>

                            <input
                                type="date"
                                value={
                                    targetDate
                                }
                                onChange={(event) =>
                                    setTargetDate(
                                        event.target.value
                                    )
                                }
                            />

                        </div>


                        <div className="form-group full-width">

                            <label>
                                Description
                            </label>

                            <textarea
                                value={
                                    description
                                }
                                onChange={(event) =>
                                    setDescription(
                                        event.target.value
                                    )
                                }
                                placeholder="Optional description"
                            />

                        </div>


                        <button
                            type="submit"
                            className="primary-button"
                            disabled={
                                savingGoal
                            }
                        >
                            {savingGoal
                                ? "Creating..."
                                : "Create Goal"}
                        </button>

                    </form>

                </section>


                {/* Goals */}

                <section className="savings-card">

                    <h3>
                        My Goals
                    </h3>

                    {loading && (
                        <p>
                            Loading goals...
                        </p>
                    )}

                    {!loading &&
                        goals.length === 0 && (
                            <p className="empty-message">
                                No savings goals found.
                                Create your first goal above.
                            </p>
                        )}


                    {!loading &&
                        goals.length > 0 && (

                            <div className="goals-grid">

                                {goals.map(
                                    (goal) => {

                                        const isSelected =
                                            selectedGoal &&
                                            selectedGoal.id ===
                                            goal.id;

                                        const saved =
                                            isSelected
                                                ? getTotalSaved()
                                                : 0;

                                        const progress =
                                            isSelected
                                                ? calculateProgress(
                                                    goal
                                                )
                                                : 0;

                                        return (
                                            <div
                                                className={`goal-card ${isSelected
                                                        ? "selected"
                                                        : ""
                                                    }`}
                                                key={
                                                    goal.id
                                                }
                                                onClick={() =>
                                                    handleSelectGoal(
                                                        goal
                                                    )
                                                }
                                            >

                                                <h4>
                                                    {
                                                        goal.goal_name
                                                    }
                                                </h4>

                                                <p className="goal-date">
                                                    Target:
                                                    {" "}
                                                    {
                                                        goal.target_date
                                                    }
                                                </p>

                                                <div className="goal-amount">
                                                    ₹
                                                    {Number(
                                                        goal.target_amount
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )}
                                                </div>

                                                {isSelected && (
                                                    <>
                                                        <div className="progress-container">

                                                            <div
                                                                className="progress-bar"
                                                                style={{
                                                                    width: `${progress}%`
                                                                }}
                                                            />

                                                        </div>

                                                        <div className="progress-info">

                                                            <span>
                                                                Saved:
                                                                ₹
                                                                {saved.toLocaleString(
                                                                    "en-IN"
                                                                )}
                                                            </span>

                                                            <span>
                                                                {progress.toFixed(
                                                                    1
                                                                )}
                                                                %
                                                            </span>

                                                        </div>
                                                    </>
                                                )}

                                                <button
                                                    type="button"
                                                    className="secondary-button"
                                                    onClick={(
                                                        event
                                                    ) => {
                                                        event.stopPropagation();

                                                        handleSelectGoal(
                                                            goal
                                                        );
                                                    }}
                                                >
                                                    {isSelected
                                                        ? "Selected"
                                                        : "View Goal"}
                                                </button>

                                            </div>
                                        );
                                    }
                                )}

                            </div>
                        )}

                </section>


                {/* Selected Goal */}

                {selectedGoal && (

                    <section className="savings-card">

                        <h3>
                            {selectedGoal.goal_name}
                        </h3>


                        <div className="goal-summary">

                            <div>
                                <span>
                                    Target
                                </span>

                                <strong>
                                    ₹
                                    {Number(
                                        selectedGoal.target_amount
                                    ).toLocaleString(
                                        "en-IN"
                                    )}
                                </strong>
                            </div>


                            <div>
                                <span>
                                    Saved
                                </span>

                                <strong>
                                    ₹
                                    {getTotalSaved().toLocaleString(
                                        "en-IN"
                                    )}
                                </strong>
                            </div>


                            <div>
                                <span>
                                    Remaining
                                </span>

                                <strong>
                                    ₹
                                    {getRemainingAmount().toLocaleString(
                                        "en-IN"
                                    )}
                                </strong>
                            </div>

                        </div>


                        {/* Contribution Form */}

                        <h3>
                            Add Contribution
                        </h3>

                        <form
                            className="contribution-form"
                            onSubmit={
                                handleAddContribution
                            }
                        >

                            <div className="form-group">

                                <label>
                                    Amount *
                                </label>

                                <input
                                    type="number"
                                    step="0.01"
                                    value={
                                        contributionAmount
                                    }
                                    onChange={(event) =>
                                        setContributionAmount(
                                            event.target.value
                                        )
                                    }
                                    placeholder="e.g. 5000"
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Date *
                                </label>

                                <input
                                    type="date"
                                    value={
                                        contributionDate
                                    }
                                    onChange={(event) =>
                                        setContributionDate(
                                            event.target.value
                                        )
                                    }
                                />

                            </div>


                            <div className="form-group full-width">

                                <label>
                                    Note
                                </label>

                                <textarea
                                    value={
                                        contributionNote
                                    }
                                    onChange={(event) =>
                                        setContributionNote(
                                            event.target.value
                                        )
                                    }
                                    placeholder="e.g. Saved from August salary"
                                />

                            </div>


                            <button
                                type="submit"
                                className="primary-button"
                                disabled={
                                    savingContribution
                                }
                            >
                                {savingContribution
                                    ? "Adding..."
                                    : "Add Contribution"}
                            </button>

                        </form>


                        {/* History */}

                        <h3>
                            Contribution History
                        </h3>

                        {contributions.length ===
                            0 && (
                                <p className="empty-message">
                                    No contributions yet.
                                </p>
                            )}


                        {contributions.length >
                            0 && (

                                <div className="contribution-table-wrapper">

                                    <table className="contribution-table">

                                        <thead>

                                            <tr>
                                                <th>
                                                    Amount
                                                </th>

                                                <th>
                                                    Date
                                                </th>

                                                <th>
                                                    Note
                                                </th>
                                            </tr>

                                        </thead>

                                        <tbody>

                                            {contributions.map(
                                                (
                                                    contribution
                                                ) => (

                                                    <tr
                                                        key={
                                                            contribution.id
                                                        }
                                                    >

                                                        <td>
                                                            ₹
                                                            {Number(
                                                                contribution.amount
                                                            ).toLocaleString(
                                                                "en-IN"
                                                            )}
                                                        </td>

                                                        <td>
                                                            {
                                                                contribution.contribution_date ||
                                                                contribution.created_at
                                                            }
                                                        </td>

                                                        <td>
                                                            {
                                                                contribution.note ||
                                                                "-"
                                                            }
                                                        </td>

                                                    </tr>

                                                )
                                            )}

                                        </tbody>

                                    </table>

                                </div>
                            )}

                    </section>
                )}

            </main>

        </div>
    );
}

export default SavingsGoals;