// SIPRI's credit line and terms link, shown wherever SIPRI figures appear (src/data/sipri.ts, condition 3).
import { SIPRI_CREDIT, SIPRI_DATABASE_URL, SIPRI_TERMS_URL } from "../data/sipri";

export function SipriCredit() {
  return (
    <p className="sipri-credit">
      <a href={SIPRI_DATABASE_URL} target="_blank" rel="noreferrer">
        {SIPRI_CREDIT}
      </a>
      . Shown by permission, not for reuse:{" "}
      <a href={SIPRI_TERMS_URL} target="_blank" rel="noreferrer">
        SIPRI terms and conditions
      </a>
      .
    </p>
  );
}
