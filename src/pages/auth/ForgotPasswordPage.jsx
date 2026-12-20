import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PasswordInput from "../../components/common/PasswordInput";
import { USING_MOCK_API } from "../../config";
import { requestPasswordReset, confirmPasswordReset } from "../../services/authApi";
import { isStrongPassword, PASSWORD_REQUIREMENT_MSG } from "../../utils/passwordValidation";
import SplitAuthLayout from "./SplitAuthLayout";
import "./split-auth.css";

const HERO_IMAGE = "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200";

function ForgotPasswordPage() {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const sendCode = async ({ isResend }) => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      if (isResend) setInfo("If an account exists, a new code has been sent.");
      else setStep("reset");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendCode = (e) => {
    e.preventDefault();
    sendCode({ isResend: false });
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code from your email");
      return;
    }
    if (!isStrongPassword(password)) {
      setError(PASSWORD_REQUIREMENT_MSG);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await confirmPasswordReset({
        email: email.trim(),
        code: code.trim(),
        password,
        passwordConfirmation: confirmPassword,
      });
      navigate("/login", {
        replace: true,
        state: {
          email: email.trim(),
          notice: "Password updated! Sign in with your new password.",
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SplitAuthLayout title="Reset your password" heroImage={HERO_IMAGE}>
      {step === "email" ? (
        <form onSubmit={handleSendCode} className="split-auth__form">
          <p className="split-auth__hint">
            Enter your email and we&apos;ll send you a 6-digit code to reset your password.
          </p>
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

          {error && <p className="split-auth__error">{error}</p>}

          <button type="submit" disabled={loading} className="split-auth__submit-btn">
            {loading ? "Sending code..." : "Send reset code"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="split-auth__form">
          <p className="split-auth__hint">
            If an account exists for <strong>{email}</strong>, we&apos;ve sent a 6-digit code.
            It expires in 15 minutes.
          </p>
          {USING_MOCK_API && (
            <p className="split-auth__info">
              Demo mode: use the code <strong>123456</strong>.
            </p>
          )}

          <div>
            <label className="split-auth__label">
              Reset code <span className="required">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              required
              className="split-auth__input"
              placeholder="6-digit code"
            />
          </div>

          <div>
            <label className="split-auth__label">
              New password <span className="required">*</span>
            </label>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="8+ chars, 1 uppercase, 1 number, 1 symbol"
            />
          </div>

          <div>
            <label className="split-auth__label">
              Confirm new password <span className="required">*</span>
            </label>
            <PasswordInput
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>

          {info && <p className="split-auth__info">{info}</p>}
          {error && <p className="split-auth__error">{error}</p>}

          <button type="submit" disabled={loading} className="split-auth__submit-btn">
            {loading ? "Updating password..." : "Reset password"}
          </button>

          <p className="split-auth__hint split-auth__hint--center">
            Didn&apos;t get a code?{" "}
            <button
              type="button"
              onClick={() => sendCode({ isResend: true })}
              disabled={loading}
              className="split-auth__link-btn"
            >
              Resend
            </button>
            {" · "}
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setError("");
                setInfo("");
                setCode("");
              }}
              className="split-auth__link-btn"
            >
              Change email
            </button>
          </p>
        </form>
      )}

      <p className="split-auth__footer-text">
        <Link to="/login">Back to login</Link>
      </p>
    </SplitAuthLayout>
  );
}

export default ForgotPasswordPage;
