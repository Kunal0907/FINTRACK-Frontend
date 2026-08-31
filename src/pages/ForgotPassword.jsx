import { useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";

function ForgotPassword() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!email.trim()) {
            setError("Email is required.");
            return;
        }

        try {
            setLoading(true);

            await apiRequest("/forgot-password", {
                method: "POST",
                body: JSON.stringify({
                    email: email.trim()
                })
            });

            setSuccess(
                "If the email is registered, a password reset OTP has been sent."
            );

            // Store email temporarily for the next page
            sessionStorage.setItem(
                "reset_email",
                email.trim()
            );

            // Move to OTP page after a short delay
            setTimeout(() => {
                navigate("/verify-reset-otp");
            }, 1000);

        } catch (error) {
            console.error(
                "Forgot password failed:",
                error
            );

            setError(error.message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                <h1>Forgot Password</h1>

                <p>
                    Enter your registered email address
                    to receive a password reset OTP.
                </p>

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="success-message">
                        {success}
                    </p>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">

                        <label>
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            placeholder="Enter your email"
                            disabled={loading}
                        />

                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Sending..."
                            : "Send Reset OTP"}
                    </button>

                </form>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => navigate("/login")}
                >
                    Back to Login
                </button>

            </div>

        </div>
    );
}

export default ForgotPassword;