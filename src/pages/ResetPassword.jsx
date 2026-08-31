import { useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";

function ResetPassword() {
    const navigate = useNavigate();

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const resetToken =
            sessionStorage.getItem("reset_token");

        if (!resetToken) {
            setError(
                "Reset session expired. Please request a new password reset."
            );
            return;
        }

        if (!newPassword) {
            setError("New password is required.");
            return;
        }

        if (!confirmPassword) {
            setError("Please confirm your new password.");
            return;
        }

        // ---------------------------------------
        // Password validation
        // ---------------------------------------

        if (newPassword.length < 8) {
            setError(
                "Password must be at least 8 characters long."
            );
            return;
        }

        if (newPassword.length > 64) {
            setError(
                "Password must not exceed 64 characters."
            );
            return;
        }

        if (!/[A-Z]/.test(newPassword)) {
            setError(
                "Password must contain at least one uppercase letter."
            );
            return;
        }

        if (!/[a-z]/.test(newPassword)) {
            setError(
                "Password must contain at least one lowercase letter."
            );
            return;
        }

        if (!/[0-9]/.test(newPassword)) {
            setError(
                "Password must contain at least one number."
            );
            return;
        }

        if (!/[^A-Za-z0-9]/.test(newPassword)) {
            setError(
                "Password must contain at least one special character."
            );
            return;
        }

        if (/\s/.test(newPassword)) {
            setError(
                "Password must not contain spaces."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setError(
                "Passwords do not match."
            );
            return;
        }

        try {
            setLoading(true);

            await apiRequest("/reset-password", {
                method: "POST",

                headers: {
                    Authorization:
                        `Bearer ${resetToken}`
                },

                body: JSON.stringify({
                    new_password: newPassword
                })
            });

            setSuccess(
                "Password reset successfully."
            );

            /*
             * Reset token is no longer needed.
             */
            sessionStorage.removeItem(
                "reset_token"
            );

            sessionStorage.removeItem(
                "reset_email"
            );

            /*
             * Go back to login after a short delay.
             */
            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (error) {
            console.error(
                "Password reset failed:",
                error
            );

            setError(error.message);

            /*
             * If reset token is invalid/expired,
             * start the reset process again.
             */
            if (error.status === 401) {
                sessionStorage.removeItem(
                    "reset_token"
                );

                sessionStorage.removeItem(
                    "reset_email"
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                <h1>Reset Password</h1>

                <p>
                    Enter your new password below.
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

                    {/* New Password */}

                    <div className="form-group">

                        <label>
                            New Password
                        </label>

                        <input
                            type="password"
                            value={newPassword}
                            onChange={(event) =>
                                setNewPassword(
                                    event.target.value
                                )
                            }
                            placeholder="Enter new password"
                            disabled={loading}
                        />

                    </div>


                    {/* Confirm Password */}

                    <div className="form-group">

                        <label>
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(event) =>
                                setConfirmPassword(
                                    event.target.value
                                )
                            }
                            placeholder="Confirm new password"
                            disabled={loading}
                        />

                    </div>


                    {/* Submit */}

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Resetting..."
                            : "Reset Password"}
                    </button>

                </form>


                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => navigate("/login")}
                    disabled={loading}
                >
                    Back to Login
                </button>

            </div>

        </div>
    );
}

export default ResetPassword;