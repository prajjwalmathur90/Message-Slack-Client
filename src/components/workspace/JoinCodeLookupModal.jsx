import { ArrowRight, CheckCircle2, Search, Send } from "lucide-react";
import { useState } from "react";

import { useWorkspaces } from "../../hooks/useWorkspaces";
import { getApiErrorMessage } from "../../services/api";
import {
  discoverWorkspaceByJoinCode,
  submitJoinRequest,
} from "../../services/workspaceService";
import { Avatar } from "../common/Avatar";
import { Button } from "../common/Button";
import { ErrorBanner } from "../common/ErrorBanner";
import { Modal } from "../common/Modal";

const SIX_DIGITS = /^\d{6}$/;

function JoinCodeLookupForm({ onClose, onOpenWorkspace }) {
  const { workspaces } = useWorkspaces();
  const [joinCode, setJoinCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  const alreadyMember = result
    ? workspaces.some((ws) => String(ws._id) === String(result.id))
    : false;

  const handleLookup = async (event) => {
    event.preventDefault();
    const cleaned = joinCode.trim();
    if (!SIX_DIGITS.test(cleaned)) {
      setError("Enter a valid 6-digit numeric join code.");
      return;
    }

    setError("");
    setSuccessMessage("");
    setResult(null);
    setIsLoading(true);
    try {
      const workspace = await discoverWorkspaceByJoinCode(cleaned);
      setResult(workspace);
    } catch (err) {
      setError(getApiErrorMessage(err, "No workspace found for that code."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestJoin = async () => {
    if (!result?.id) return;
    setError("");
    setSuccessMessage("");
    setIsRequesting(true);
    try {
      await submitJoinRequest(result.id);
      setSuccessMessage(
        `Join request sent to ${result.name}. A workspace admin must approve it before you can access channels.`,
      );
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Unable to submit join request right now."),
      );
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={() => {
        if (!isRequesting) onClose();
      }}
      title="Find workspace by code"
      subtitle="Search using a 6-digit numeric join code and request permission to join."
      footer={
        <>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isRequesting}
          >
            Close
          </Button>
          {result && alreadyMember ? (
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onOpenWorkspace(result.id);
              }}
            >
              Open workspace
              <ArrowRight size={14} aria-hidden="true" />
            </Button>
          ) : result && !successMessage ? (
            <Button
              variant="primary"
              loading={isRequesting}
              onClick={handleRequestJoin}
            >
              <Send size={13} aria-hidden="true" />
              Request to join
            </Button>
          ) : (
            <Button
              variant="primary"
              type="submit"
              form="lookup-workspace-form"
              loading={isLoading}
            >
              <Search size={14} aria-hidden="true" />
              Search
            </Button>
          )}
        </>
      }
    >
      <form
        id="lookup-workspace-form"
        onSubmit={handleLookup}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <div className="field">
          <label className="field-label" htmlFor="join-code-input">
            Six-digit join code
          </label>
          <input
            id="join-code-input"
            className="input"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={joinCode}
            onChange={(event) => {
              const digitsOnly = event.target.value
                .replace(/\D/g, "")
                .slice(0, 6);
              setJoinCode(digitsOnly);
              setResult(null);
              setError("");
              setSuccessMessage("");
            }}
            placeholder="e.g. 482913"
            style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.14em" }}
            autoFocus
          />
          <span className="field-hint">
            Searching does not automatically join the workspace.
          </span>
        </div>
      </form>

      <ErrorBanner message={error} />

      {successMessage && (
        <div className="banner" role="status" style={{ backgroundColor: "var(--color-success-bg)", borderColor: "var(--color-success-border)", color: "var(--color-accent-text)" }}>
          <CheckCircle2 size={15} className="banner-icon" aria-hidden="true" />
          <div className="banner-body">{successMessage}</div>
        </div>
      )}

      {result && (
        <div className="ws-lookup-result">
          <div className="ws-lookup-header">
            <Avatar name={result.name} seed={result.id} size={34} square />
            <div>
              <div className="ws-lookup-name">{result.name}</div>
              <div className="field-hint">
                Code:{" "}
                <span style={{ fontFamily: "var(--font-mono)" }}>
                  {result.joinCode}
                </span>
              </div>
            </div>
          </div>
          {result.description && (
            <p className="ws-lookup-desc">{result.description}</p>
          )}
          {alreadyMember && (
            <p className="field-hint" style={{ marginTop: "2px" }}>
              You are already a member of this workspace.
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}

export function JoinCodeLookupModal({
  isOpen,
  onClose,
  onOpenWorkspace,
}) {
  if (!isOpen) return null;
  return (
    <JoinCodeLookupForm onClose={onClose} onOpenWorkspace={onOpenWorkspace} />
  );
}
