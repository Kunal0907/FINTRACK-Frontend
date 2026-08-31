import { useNavigate } from "react-router-dom";

function Welcome() {
    const navigate = useNavigate();

    return (
        <main className="welcome-page">
            <div className="welcome-orb welcome-orb-one" />
            <div className="welcome-orb welcome-orb-two" />

            <section className="welcome-card">
                <div className="welcome-brand">
                    <span className="welcome-logo">₹</span>
                    <span>FINTRACK</span>
                </div>

                <div className="welcome-content">
                    <div className="welcome-copy">
                        <span className="welcome-kicker">PERSONAL FINANCE, SIMPLIFIED</span>
                        <h1>Know where your money goes. <em>Own where it goes next.</em></h1>
                        <p>
                            FINTRACK helps you track expenses, understand spending patterns,
                            plan your finances and build better money habits — all in one place.
                        </p>

                        <div className="welcome-actions">
                            <button className="welcome-primary" onClick={() => navigate("/login")}>Login</button>
                            <button className="welcome-secondary" onClick={() => navigate("/register")}>Create Account</button>
                        </div>

                        <div className="welcome-trust">
                            <span>✓ Expense tracking</span>
                            <span>✓ Smart insights</span>
                            <span>✓ Savings goals</span>
                        </div>
                    </div>

                    <div className="welcome-preview" aria-hidden="true">
                        <div className="preview-window">
                            <div className="preview-top">
                                <div><span></span><span></span><span></span></div>
                                <b>FINTRACK</b>
                                <i>◐</i>
                            </div>
                            <div className="preview-greeting">Good money habits start here.</div>
                            <div className="preview-balance">
                                <small>Available balance</small>
                                <strong>₹42,850</strong>
                                <span>↑ 12.4% this month</span>
                            </div>
                            <div className="preview-grid">
                                <div><small>Income</small><b>₹60,000</b></div>
                                <div><small>Expenses</small><b>₹17,150</b></div>
                            </div>
                            <div className="preview-chart">
                                <div className="preview-chart-line" />
                                <div className="preview-bars"><span/><span/><span/><span/><span/><span/></div>
                            </div>
                            <div className="preview-list">
                                <span>Recent expenses</span>
                                <b>Food&nbsp;&nbsp; ₹420</b>
                                <b>Travel&nbsp;&nbsp; ₹850</b>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Welcome;
