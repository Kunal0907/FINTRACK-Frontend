import { useState } from "react";
import { useNavigate } from "react-router-dom";

function VerifyLoginOtp() {
  const navigate = useNavigate();

  const email = sessionStorage.getItem("loginEmail");

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
        const response = await fetch(
            "https://fintrack-backend-xcm7.onrender.com/api/verify-login-otp",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                },

                body: JSON.stringify({
                    email: email,
                    otp: otp,
                }),
            }
        );

        const contentType =
            response.headers.get("content-type");

        let data;

        if (
            contentType &&
            contentType.includes("application/json")
        ) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        if (!response.ok) {
            setError(
                typeof data === "string"
                    ? data
                    : data.message
            );

            return;
        }

        localStorage.setItem(
            "token",
            data.token
        );

        sessionStorage.removeItem(
            "loginEmail"
        );

        navigate("/dashboard");

    } catch (error) {
        setError(
            "Unable to connect to the backend server."
        );
    } finally {
        setLoading(false);
    }
};

  return (
    <div className="login-container">

      <div className="login-card">

        <h1>Expense Tracker</h1>

        <h2>Verify OTP</h2>

        <p>
          OTP has been sent to:
        </p>

        <strong>{email}</strong>

        <form onSubmit={handleVerify}>

          <div className="form-group">

            <label>OTP</label>

            <input
              type="text"
              value={otp}
              onChange={(event) =>
                setOtp(event.target.value)
              }
              placeholder="Enter 6-digit OTP"
              maxLength="6"
              required
            />

          </div>

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Verifying..."
              : "Verify OTP"}
          </button>

        </form>

      </div>

    </div>
  );
}

export default VerifyLoginOtp;