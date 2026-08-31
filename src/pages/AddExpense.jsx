import { useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";

function AddExpense() {
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [expenseDate, setExpenseDate] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!title || !amount || !category || !expenseDate) {
            setError("Please fill all required fields.");
            return;
        }

        if (Number(amount) <= 0) {
            setError("Amount must be greater than 0.");
            return;
        }

        try {
            setLoading(true);

            await apiRequest("/expenses", {
                method: "POST",
                body: JSON.stringify({
                    title,
                    amount: Number(amount),
                    category,
                    description,
                    expense_date: expenseDate
                })
            });

            setSuccess("Expense added successfully.");

            setTitle("");
            setAmount("");
            setCategory("");
            setDescription("");
            setExpenseDate("");

        } catch (error) {
            console.error("Failed to add expense:", error);

            setError(error.message);

            if (error.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="expense-form-page">

            {/* Header */}
            <div className="expense-form-header">

                <h1>Expense Tracker</h1>

                <button
                    className="btn-secondary"
                    onClick={() => navigate("/dashboard")}
                >
                    Dashboard
                </button>

            </div>


            {/* Form */}
            <div className="expense-form-container">

                <h2>Add Expense</h2>

                {error && (
                    <p className="form-error">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="form-success">
                        {success}
                    </p>
                )}

                <form
                    className="expense-form"
                    onSubmit={handleSubmit}
                >

                    {/* Title */}
                    <div className="form-group">

                        <label>
                            Title
                        </label>

                        <input
                            type="text"
                            value={title}
                            onChange={(event) =>
                                setTitle(event.target.value)
                            }
                            placeholder="e.g. Lunch"
                        />

                    </div>


                    {/* Amount */}
                    <div className="form-group">

                        <label>
                            Amount
                        </label>

                        <input
                            type="number"
                            step="0.01"
                            value={amount}
                            onChange={(event) =>
                                setAmount(event.target.value)
                            }
                            placeholder="e.g. 250"
                        />

                    </div>


                    {/* Category */}
                    <div className="form-group">

                        <label>
                            Category
                        </label>

                        <select
                            value={category}
                            onChange={(event) =>
                                setCategory(event.target.value)
                            }
                        >

                            <option value="">
                                Select category
                            </option>

                            <option value="Food">
                                Food
                            </option>

                            <option value="Transport">
                                Transport
                            </option>

                            <option value="Shopping">
                                Shopping
                            </option>

                            <option value="Bills">
                                Bills
                            </option>

                            <option value="Entertainment">
                                Entertainment
                            </option>

                            <option value="Health">
                                Health
                            </option>

                            <option value="Other">
                                Other
                            </option>

                        </select>

                    </div>


                    {/* Description */}
                    <div className="form-group">

                        <label>
                            Description
                        </label>

                        <textarea
                            value={description}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            placeholder="Optional description"
                        />

                    </div>


                    {/* Expense Date */}
                    <div className="form-group">

                        <label>
                            Expense Date
                        </label>

                        <input
                            type="date"
                            value={expenseDate}
                            onChange={(event) =>
                                setExpenseDate(event.target.value)
                            }
                        />

                    </div>


                    {/* Buttons */}
                    <div className="expense-form-buttons">

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                        >
                            {loading
                                ? "Adding..."
                                : "Add Expense"}
                        </button>

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() =>
                                navigate("/dashboard")
                            }
                        >
                            Cancel
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default AddExpense;