import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { BrandLockup } from "../components/common/BrandMark";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { useAuth } from "../hooks/useAuth";

export function Privacy() {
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
          <h1 className="legal-title">Privacy Policy</h1>
          <p className="legal-meta">
            Effective date:{" "}
            <span className="legal-placeholder">[TO BE VERIFIED: EFFECTIVE DATE]</span>
            {" · "}Operator:{" "}
            <span className="legal-placeholder">[TO BE VERIFIED: LEGAL ENTITY NAME]</span>
          </p>

          <ErrorBanner
            tone="warning"
            className="legal-callout"
            message="This draft summarizes data handling observed in the current repository source code. It is not legal advice and must be reviewed and completed by the operator before public launch."
          />

          <section className="legal-section">
            <h2>1. Account and Workspace Data</h2>
            <p>
              Based on the current backend database schemas, the application stores:
            </p>
            <ul className="legal-list">
              <li>Account email address, username, bcrypt-hashed password, and an avatar URL.</li>
              <li>Workspace name, optional description, join code, member IDs, and membership roles.</li>
              <li>Channel names and associated workspace references.</li>
              <li>Messages containing body text, optional image reference, sender ID, channel ID, workspace ID, and timestamps.</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>2. Cookies and Browser Storage</h2>
            <p>
              When you sign in, the backend sets an HTTP-only cookie named{" "}
              <code>token</code> containing a signed authentication token. The
              frontend does not store authentication tokens or cached user
              profiles in <code>localStorage</code> or{" "}
              <code>sessionStorage</code>; active account metadata is fetched in
              memory from <code>GET /api/v1/users/me</code>.
            </p>
          </section>

          <section className="legal-section">
            <h2>3. Notifications and Third-Party Services</h2>
            <p>
              When an admin adds a member to a workspace, the backend may enqueue
              an invitation email using Redis/BullMQ and Nodemailer (configured via
              SMTP credentials). Confirm active subprocessors and external avatar
              hosts before launch:{" "}
              <span className="legal-placeholder">[TO BE VERIFIED: SUBPROCESSORS]</span>.
            </p>
          </section>

          <section className="legal-section">
            <h2>4. Retention and Deletion</h2>
            <p>
              Automated message or account retention schedules are not implemented
              in the current repository. Deleting a workspace removes associated
              channels but does not automatically cascade-delete historical messages.
              Operator policy:{" "}
              <span className="legal-placeholder">[TO BE VERIFIED: RETENTION & DELETION POLICY]</span>.
            </p>
          </section>

          <section className="legal-section">
            <h2>5. Contact and Rights Requests</h2>
            <p>
              For questions or privacy requests, contact:{" "}
              <span className="legal-placeholder">[TO BE VERIFIED: PRIVACY CONTACT EMAIL]</span>.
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
