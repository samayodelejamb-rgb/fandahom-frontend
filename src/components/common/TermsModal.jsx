import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import "./TermsModal.css";

function TermsModal({ onClose, mode = "terms" }) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const titleId = useId();
  const isPrivacy = mode === "privacy";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (!dialog.open) {
      dialog.showModal();
      closeBtnRef.current?.focus();
    }

    // Fallback light-dismiss for browsers lacking native closedby="any"
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const handlePointerDown = (e) => {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutside = isOutside(e);
      }
    };

    const handlePointerUp = (e) => {
      if (!("closedBy" in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="terms-modal__dialog"
      aria-labelledby={titleId}
      closedby="any"
      onClose={onClose}
    >
      <div className="terms-modal__header">
        <h1 id={titleId}>{isPrivacy ? "Privacy Policy" : "Terms & Conditions"}</h1>
        <button
          type="button"
          className="terms-modal__close"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close"
        >
          <X size={20} />
        </button>
      </div>

      <div className="terms-modal__content">
        {isPrivacy ? (
          <>
            <p>
              Fandahom respects your privacy and handles your personal data responsibly.
              This policy explains how we collect and use information on our platform.
            </p>
            <h2>1. Information We Collect</h2>
            <p>
              We collect account details you provide when registering or listing a property,
              such as your name, email address, and listing media.
            </p>
            <h2>2. How We Use Information</h2>
            <p>
              Your information is used to operate your account, publish and manage your
              property listings, and keep your session secure.
            </p>
            <h2>3. Cookies &amp; Sessions</h2>
            <p>
              We use strictly necessary session and CSRF cookies to keep you signed in and
              protect account actions.
            </p>
            <h2>4. Contact</h2>
            <p>
              For privacy questions, please reach out via our Contact page or email{" "}
              <a href="mailto:hello@fandahom.com">hello@fandahom.com</a>.
            </p>
          </>
        ) : (
          <>
            <p>
              Welcome to Fandahom. By creating an account, you agree to be bound by
              the following terms and conditions. Please read them carefully before
              proceeding.
            </p>
            <h2>1. Use of Platform</h2>
            <p>
              Fandahom provides a platform for browsing, listing, and enquiring
              about real estate properties. You agree to use this platform only
              for lawful purposes.
            </p>
            <h2>2. Account Responsibility</h2>
            <p>
              You are responsible for maintaining the confidentiality of your
              account credentials and for all activities that occur under your
              account.
            </p>
            <h2>3. Property Listings</h2>
            <p>
              Fandahom does not guarantee the accuracy of property listings
              provided by agents or third parties. Users are advised to conduct
              their own due diligence before entering into any transaction.
            </p>
            <h2>4. Privacy</h2>
            <p>
              We collect and use your personal information in accordance with our
              Privacy Policy. By using Fandahom, you consent to such collection
              and use.
            </p>
            <h2>5. Changes to Terms</h2>
            <p>
              Fandahom reserves the right to update these terms at any time.
              Continued use of the platform after changes constitutes acceptance
              of the new terms.
            </p>
          </>
        )}
        <p className="terms-modal__note">
          (Placeholder text — replace with actual legal terms before launch.)
        </p>
      </div>

      <div className="terms-modal__footer">
        <button
          ref={closeBtnRef}
          type="button"
          className="terms-modal__close-btn"
          onClick={() => dialogRef.current?.close()}
          autoFocus
        >
          Close
        </button>
      </div>
    </dialog>
  );
}

export default TermsModal;
