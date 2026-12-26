import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { BrandLockup } from "../components/common/BrandMark";
import { Button } from "../components/common/Button";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { Spinner } from "../components/common/Spinner";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage, getApiFieldErrors } from "../services/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Login() {
  const { isAuthenticated, isInitializing, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("signin");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isInitializing) {
    return (
      <div className="full-page-loader">
        <Spinner size={20} label="Verifying session" />
        <span>Checking session…</span>
      </div>
    );
  }

  if (isAuthenticated) {
    const target = location.state?.from || "/workspaces";
    return <Navigate to={target === "/login" ? "/workspaces" : target} replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setSubmitError("");
  };

  const validateForm = () => {
    const errors = {};
    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    if (mode === "signup" && !trimmedUsername) {
      errors.username = "Username is required.";
    }

    if (!trimmedEmail) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (mode === "signup" && password.length < 6) {
      errors.password = "Use at least 6 characters for your password.";
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateForm();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError("");
      return;
    }

    setFieldErrors({});
    setSubmitError("");
    setIsSubmitting(true);

    try {
      if (mode === "signin") {
        await signIn({ email: email.trim(), password });
      } else {
        await signUp({
          username: username.trim(),
          email: email.trim(),
          password,
        });
      }

      const redirectTo =
        location.state?.from && location.state.from !== "/login"
          ? location.state.from
          : "/workspaces";
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const serverFields = getApiFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setFieldErrors(serverFields);
      }
      setSubmitError(
        getApiErrorMessage(
          error,
          mode === "signin"
            ? "Unable to sign in. Check your credentials and try again."
            : "Unable to create your account. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSignIn = mode === "signin";

  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <Link to="/login" className="brand-lockup" aria-label="Relay home">
          <BrandLockup size={25} />
        </Link>
        <nav className="auth-topbar-links" aria-label="Legal">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </nav>
      </header>

      <main className="auth-main">
        <section className="auth-card" aria-labelledby="auth-heading">
          <div className="auth-brand">
            <BrandLockup size={30} />
          </div>

          <div className="auth-header">
            <h1 id="auth-heading" className="auth-title">
              {isSignIn ? "Welcome back" : "Create your account"}
            </h1>
            <p className="auth-subtitle">
              {isSignIn
                ? "Sign in to continue to your workspace."
                : "Register to create or join team workspaces."}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <ErrorBanner message={submitError} />

            {!isSignIn && (
              <div className="field">
                <label className="field-label" htmlFor="auth-username">
                  Username
                </label>
                <input
                  id="auth-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  className={`input${fieldErrors.username ? " input-invalid" : ""}`}
                  placeholder="your-name"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.username)}
                />
                {fieldErrors.username && (
                  <span className="field-error">{fieldErrors.username}</span>
                )}
              </div>
            )}

            <div className="field">
              <label className="field-label" htmlFor="auth-email">
                Email address
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                className={`input${fieldErrors.email ? " input-invalid" : ""}`}
                placeholder="you@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.email)}
              />
              {fieldErrors.email && (
                <span className="field-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="auth-password">
                Password
              </label>
              <div className="password-wrap">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignIn ? "current-password" : "new-password"}
                  className={`input${fieldErrors.password ? " input-invalid" : ""}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.password)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="field-error">{fieldErrors.password}</span>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
              className="auth-submit"
            >
              {isSignIn ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="auth-divider">or</div>

          <p className="auth-switch">
            {isSignIn ? (
              <>
                New here?{" "}
                <button
                  type="button"
                  className="auth-switch-btn"
                  onClick={() => switchMode("signup")}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  className="auth-switch-btn"
                  onClick={() => switchMode("signin")}
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </section>
      </main>

      <footer className="auth-footer">
        <span>Relay — local development client</span>
        <div className="auth-footer-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </div>
      </footer>
    </div>
  );
}
