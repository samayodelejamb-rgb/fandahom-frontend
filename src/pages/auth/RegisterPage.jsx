import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import PasswordInput from "../../components/common/PasswordInput";
import TermsModal from "../../components/common/TermsModal";
import { USING_MOCK_API } from "../../config";
import { requestRegistrationCode, verifyRegistration } from "../../services/authApi";
import { isStrongPassword, PASSWORD_REQUIREMENT_MSG } from "../../utils/passwordValidation";
import SplitAuthLayout from "./SplitAuthLayout";
import "./split-auth.css";

const HERO_IMAGE = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200";

function RegisterPage() {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const pendingWishlistId = location.state?.pendingWishlistId;

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await requestRegistrationCode(email.trim());
      setStep("details");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await requestRegistrationCode(email.trim());
      setInfo("A new code has been sent to your email.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async (e) => {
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
    if (!agreedToTerms) {
      setError("You must agree to the Terms & Conditions to continue");
      return;
    }

    setLoading(true);
    try {
      await verifyRegistration({
        email: email.trim(),
        code: code.trim(),
        firstname,
        lastname,
        password,
        passwordConfirmation: confirmPassword,
      });
      navigate("/login", {
        replace: true,
        state: {
          pendingWishlistId,
          email: email.trim(),
          notice: "Account created! Sign in to continue.",
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SplitAuthLayout title="Create your account" heroImage={HERO_IMAGE}>
        {step === "email" ? (
          <form onSubmit={handleSendCode} className="split-auth__form">
            <p className="split-auth__hint">
              Enter your email and we&apos;ll send you a 6-digit verification code.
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
              {loading ? "Sending code..." : "Send verification code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCreateAccount} className="split-auth__form">
            <p className="split-auth__hint">
              We sent a 6-digit code to <strong>{email}</strong>. It expires in 15 minutes.
            </p>
            {USING_MOCK_API && (
              <p className="split-auth__info">
                Demo mode: use the code <strong>123456</strong>.
              </p>
            )}

            <div>
              <label className="split-auth__label">
                Verification code <span className="required">*</span>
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
                First name <span className="required">*</span>
              </label>
              <input
                type="text"
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
                required
                className="split-auth__input"
              />
            </div>

            <div>
              <label className="split-auth__label">
                Last name <span className="required">*</span>
              </label>
              <input
                type="text"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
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
                autoComplete="new-password"
                placeholder="8+ chars, 1 uppercase, 1 number, 1 symbol"
              />
              {password.length > 0 && (
                <div className="split-auth__pw-rules" aria-live="polite">
                  <span className={password.length >= 8 ? "is-met" : ""}>8+ chars</span>
                  <span className={/[A-Z]/.test(password) ? "is-met" : ""}>Uppercase</span>
                  <span className={/[0-9]/.test(password) ? "is-met" : ""}>Number</span>
                  <span className={/[^A-Za-z0-9]/.test(password) ? "is-met" : ""}>Symbol</span>
                </div>
              )}
            </div>

            <div>
              <label className="split-auth__label">
                Confirm password <span className="required">*</span>
              </label>
              <PasswordInput
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            <label className="split-auth__checkbox-row">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
              />
              <span>
                I agree to the{" "}
                <button
                  type="button"
                  onClick={() => setShowTerms(true)}
                  className="split-auth__link-btn"
                >
                  Terms &amp; Conditions
                </button>{" "}
                and Privacy Policy
              </span>
            </label>

            {info && <p className="split-auth__info">{info}</p>}
            {error && <p className="split-auth__error">{error}</p>}

            <button type="submit" disabled={loading} className="split-auth__submit-btn">
              {loading ? "Creating account..." : "Create account"}
            </button>

            <p className="split-auth__hint split-auth__hint--center">
              Didn&apos;t get a code?{" "}
              <button
                type="button"
                onClick={handleResend}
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
          Already have an account?{" "}
          <Link to="/login" state={{ pendingWishlistId }}>Sign in</Link>
        </p>

        <p className="split-auth__terms-note">
          By registering, you confirm that all listings and information provided are accurate.
        </p>
      </SplitAuthLayout>

      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
    </>
  );
}

export default RegisterPage;
