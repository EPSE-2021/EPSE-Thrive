import React, {useEffect, useState} from "react";

const purposeLabels = {
  account: "My app account",
  journaling: "My journal and check-ins",
  activities: "My wellness activities",
};

export default function PersonalConsent({request}) {
  const [forms, setForms] = useState([]);
  const [audience, setAudience] = useState("");
  const [scope, setScope] = useState("account");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await request("me/consent/personal-forms");
      const available = Array.isArray(result?.forms) ? result.forms : [];
      setForms(available);
      setAudience(current => current || available[0]?.audience || "");
    } catch (err) {
      setError(err?.message || "The personal-use forms could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    request("me/consent/personal-forms")
      .then(result => {
        if (!active) return;
        const available = Array.isArray(result?.forms) ? result.forms : [];
        setForms(available);
        setAudience(current => current || available[0]?.audience || "");
        setError("");
      })
      .catch(err => {
        if (active) setError(err?.message || "The personal-use forms could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [request]);

  const form = forms.find(item => item.audience === audience);
  const scopes = (form?.scopes || []).filter(item => purposeLabels[item]);

  return <section aria-labelledby="personal-consent-title" style={{
    background: "#fff", color: "#182230", padding: 24, borderRadius: 16,
    width: "min(760px, 100%)", boxSizing: "border-box", marginTop: 20,
    boxShadow: "0 12px 32px rgba(16,24,40,.14)", textAlign: "left"
  }}>
    <p style={{color: "#3448A5", fontWeight: 700, letterSpacing: ".08em", marginBottom: 8}}>
      YOUR INFORMATION · YOUR CHOICES
    </p>
    <h2 id="personal-consent-title" style={{marginTop: 0}}>Consent &amp; Privacy Center</h2>
    <p>Review the November 6 personal-use form. Clinical care, assessments, research, and record sharing require separate authorization.</p>

    {error && <p role="alert" style={{color: "#9B1C1C"}}>{error}</p>}
    {loading && <p role="status">Loading approved personal-use forms…</p>}

    {!loading && forms.length > 0 && <>
      <label style={{display: "block", margin: "18px 0 12px"}}>
        Form audience
        <select value={audience} onChange={event => setAudience(event.target.value)}
          style={{display: "block", width: "100%", padding: 10, marginTop: 6}}>
          {forms.map(item => <option key={item.id} value={item.audience}>
            {item.audience === "youth" ? "Youth form" : "Adult form"}
          </option>)}
        </select>
      </label>
      <label style={{display: "block", margin: "12px 0 18px"}}>
        Personal-use purpose to review
        <select value={scope} onChange={event => setScope(event.target.value)}
          style={{display: "block", width: "100%", padding: 10, marginTop: 6}}>
          {scopes.map(item => <option key={item} value={item}>{purposeLabels[item]}</option>)}
        </select>
      </label>

      {form && <article style={{border: "1px solid #D0D5DD", borderRadius: 12, padding: 18}}>
        <h3 style={{marginTop: 0}}>{form.title}</h3>
        <p>Version {form.version} · {purposeLabels[scope]}</p>
        <div style={{whiteSpace: "pre-wrap", lineHeight: 1.6}}>{form.body}</div>
        <p style={{borderTop: "1px solid #EAECF0", marginTop: 18, paddingTop: 14, fontSize: 14}}>
          Owner-approved wording dated {form.owner_approval?.approval_date || form.effective_from}.
          This is not clinical or legal approval.
        </p>
      </article>}
      <p role="note" style={{background: "#F2F4F7", padding: 12, borderRadius: 8, marginTop: 16}}>
        This page is a read-only form preview. Viewing it does not record consent, create a signature or grant, or authorize clinical care or information sharing. Audience selection is for preview only and does not establish age or eligibility.
      </p>
    </>}

    {!loading && !forms.length && !error && <p role="status">No personal-use form versions are available.</p>}
    <button type="button" onClick={load} disabled={loading}
      style={{marginTop: 12, padding: "10px 16px", borderRadius: 8, border: 0, background: "#3448A5", color: "white", fontWeight: 600}}>
      {loading ? "Loading…" : "Refresh forms"}
    </button>
  </section>;
}
