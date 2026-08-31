import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import apiRequest from "../services/api";

function EditExpense() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [expenseDate, setExpenseDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
            return;
        }

        loadExpense();
    }, [id]);

    const loadExpense = async () => {
        try {
            const expenses =
                await apiRequest("/expenses");

            const expense =
                expenses.find(
                    (item) =>
                        item.id === Number(id)
                );

            if (!expense) {
                setError("Expense not found.");
                return;
            }

            setTitle(expense.title);
            setAmount(expense.amount);
            setCategory(expense.category);
            setDescription(
                expense.description || ""
            );
            setExpenseDate(
                expense.expense_date
            );

        } catch (error) {
            console.error(
                "Failed to load expense:",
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

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (
            !title ||
            !amount ||
            !category ||
            !expenseDate
        ) {
            setError(
                "Please fill all required fields."
            );
            return;
        }

        if (Number(amount) <= 0) {
            setError(
                "Amount must be greater than 0."
            );
            return;
        }

        try {
            setSaving(true);

            await apiRequest(
                `/expenses/${id}`,
                {
                    method: "PUT",

                    body: JSON.stringify({
                        title,
                        amount: Number(amount),
                        category,
                        description,
                        expense_date: expenseDate
                    })
                }
            );

            setSuccess(
                "Expense updated successfully."
            );

        } catch (error) {
            console.error(
                "Failed to update expense:",
                error
            );

            setError(error.message);

            if (error.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
            }

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="expense-form-page">

                <div className="expense-form-container">

                    <p>
                        Loading expense...
                    </p>

                </div>

            </div>
        );
    }

    return (
        <div className="expense-form-page">

            {/* Header */}
            <div className="expense-form-header">

                <h1>Expense Tracker</h1>

                <button
                    className="btn-secondary"
                    onClick={() =>
                        navigate("/dashboard")
                    }
                >
                    Dashboard
                </button>

            </div>


            {/* Form */}
            <div className="expense-form-container">

                <h2>Edit Expense</h2>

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

                {!error && (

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
                                    setTitle(
                                        event.target.value
                                    )
                                }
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
                                    setAmount(
                                        event.target.value
                                    )
                                }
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
                                    setCategory(
                                        event.target.value
                                    )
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
                                    setDescription(
                                        event.target.value
                                    )
                                }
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
                                    setExpenseDate(
                                        event.target.value
                                    )
                                }
                            />

                        </div>


                        {/* Buttons */}
                        <div className="expense-form-buttons">

                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={saving}
                            >
                                {saving
                                    ? "Updating..."
                                    : "Update Expense"}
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

                )}

            </div>

        </div>
    );
}

export default EditExpense;