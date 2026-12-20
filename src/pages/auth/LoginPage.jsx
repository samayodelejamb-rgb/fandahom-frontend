import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import PasswordInput from "../../components/common/PasswordInput";
import { useAuth } from "../../context/useAuth";
import SplitAuthLayout from "./SplitAuthLayout";
import "./split-auth.css";

const HERO_IMAGE = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200";

function LoginPage() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const notice = location.state?.notice;

  const pendingWishlistId = location.state?.pendingWishlistId;
  const redirectTo = pendingWishlistId
    ? `/property/${pendingWishlistId}`
    : location.state?.from || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SplitAuthLayout title="Sign in" heroImage={HERO_IMAGE}>
      {notice && <p className="split-auth__notice">{notice}</p>}

      <form onSubmit={handleSubmit} className="split-auth__form">
        <div>
          <label className="split-auth__label">
            Email Address <span className="required">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="split-auth__input"
          />
        </div>

        <div>
          <label className="split-auth__label">
            Password <span className="required">*</span>
          </label>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>

        {error && <p className="split-auth__error">{error}</p>}

        <button type="submit" disabled={loading} className="split-auth__submit-btn">
          {loading ? "Signing in..." : "Continue"}
        </button>
      </form>

      <p className="split-auth__footer-text">
        New to Fandahom?{" "}
        <Link to="/register" state={{ pendingWishlistId }}>Create account</Link>
      </p>

      <div className="split-auth__divider">OR</div>

      <button type="button" className="split-auth__social-btn" disabled title="Coming soon">
        Continue with Google
      </button>
      <button type="button" className="split-auth__social-btn" disabled title="Coming soon">
        Continue with Apple
      </button>
      <button type="button" className="split-auth__social-btn" disabled title="Coming soon">
        Continue with Facebook
      </button>

      <p className="split-auth__footer-text">
        <Link to="/forgot-password">Forgot password?</Link>
      </p>
    </SplitAuthLayout>
  );
}

export default LoginPage;
