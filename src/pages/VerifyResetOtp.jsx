import { useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../services/api";

function VerifyResetOtp() {
    const navigate = useNavigate();

    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const email =
        sessionStorage.getItem("reset_email");

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!email) {
            setError(
                "Reset session expired. Please request a new OTP."
            );
            return;
        }

        if (!otp.trim()) {
            setError("OTP is required.");
            return;
        }

        if (!/^\d{6}$/.test(otp.trim())) {
            setError("OTP must be 6 digits.");
            return;
        }

        try {
            setLoading(true);

            const data = await apiRequest(
                "/verify-reset-otp",
                {
                    method: "POST",
                    body: JSON.stringify({
                        email: email,
                        otp: otp.trim()
                    })
                }
            );

            /*
             * Backend returns:
             *
             * {
             *   "message": "OTP verified successfully",
             *   "reset_token": "..."
             * }
             */

            sessionStorage.setItem(
                "reset_token",
                data.reset_token
            );

            setSuccess(
                "OTP verified successfully."
            );

            setTimeout(() => {
                navigate("/reset-password");
            }, 800);

        } catch (error) {
            console.error(
                "OTP verification failed:",
                error
            );

            setError(error.message);

        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        navigate("/forgot-password");
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                <h1>Verify OTP</h1>

                <p>
                    Enter the 6-digit OTP sent to:
                </p>

                <p>
                    <strong>{email}</strong>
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
                            OTP
                        </label>

                        <input
                            type="text"
                            value={otp}
                            onChange={(event) => {
                                const value =
                                    event.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 6);

                                setOtp(value);
                            }}
                            placeholder="Enter 6-digit OTP"
                            maxLength="6"
                            disabled={loading}
                        />

                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Verifying..."
                            : "Verify OTP"}
                    </button>

                </form>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={handleBack}
                    disabled={loading}
                >
                    Back
                </button>

            </div>

        </div>
    );
}

export default VerifyResetOtp;