import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { BrandLockup } from "../components/common/BrandMark";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { useAuth } from "../hooks/useAuth";

export function Terms() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="legal-page">
      <header className="legal-header">
        <Link to={isAuthenticated ? "/workspaces" : "/login"} className="brand-lockup">
          <BrandLockup size={25} />
        </Link>
        <Link
          to={isAuthenticated ? "/workspaces" : "/login"}
          className="btn btn-secondary btn-sm"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          {isAuthenticated ? "Back to workspaces" : "Back to sign in"}
        </Link>
      </header>

      <main className="legal-main">
        <article className="legal-card">
          <div className="legal-kicker">Legal Draft</div>
          <h1 className="legal-title">Terms of Service</h1>
          <p className="legal-meta">
            Effective date:{" "}
            <span className="legal-placeholder">[TO BE VERIFIED: EFFECTIVE DATE]</span>
            {" · "}Operator:{" "}
            <span className="legal-placeholder">[TO BE VERIFIED: LEGAL ENTITY NAME]</span>
          </p>

          <ErrorBanner
            tone="warning"
            className="legal-callout"
            message="This draft is provided for local development and launch planning only. It must be finalized and verified by the operator and legal counsel before accepting external users."
          />

          <section className="legal-section">
            <h2>1. Service Scope</h2>
            <p>
              Relay is currently a local development workspace messaging client
              connected to the Message-Slack-App backend. Production domain,
              HTTPS termination, and socket handshake authentication are not yet
              configured in this phase.
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Accounts and Workspace Roles</h2>
            <p>
              Users are responsible for keeping their credentials confidential.
              Workspace creators are assigned the <code>admin</code> role and may
              create channels and manage membership via backend APIs. Acceptable
              use rules:{" "}
              <span className="legal-placeholder">[TO BE VERIFIED: ACCEPTABLE USE TERMS]</span>.
            </p>
          </section>

          <section className="legal-section">
            <h2>3. Security Notice for Current Build</h2>
            <p>
              While HTTP API routes verify authentication cookies and workspace
              membership, the current Socket.IO server does not enforce handshake
              authentication or room authorization. Do not submit sensitive or
              confidential production data until subsequent backend security
              phases are completed.
            </p>
          </section>

          <section className="legal-section">
            <h2>4. Availability, Liability, and Governing Law</h2>
            <p>
              Service level commitments, warranty disclaimers, and limitations of
              liability must be defined by the operator:{" "}
              <span className="legal-placeholder">[TO BE VERIFIED: LIABILITY TERMS]</span>.
            </p>
            <p>
              Governing jurisdiction:{" "}
              <span className="legal-placeholder">[TO BE VERIFIED: JURISDICTION]</span>.
            </p>
          </section>

          <section className="legal-section">
            <h2>5. Contact</h2>
            <p>
              Questions regarding these terms should be directed to:{" "}
              <span className="legal-placeholder">[TO BE VERIFIED: SUPPORT CONTACT EMAIL]</span>.
            </p>
          </section>
        </article>
      </main>

      <footer className="legal-footer">
        <span>Relay — draft legal notice</span>
        <div className="legal-footer-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </div>
      </footer>
    </div>
  );
}
