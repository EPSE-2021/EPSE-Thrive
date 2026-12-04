import PersonNameFields from './PersonNameFields.jsx';
import React,{useEffect,useState} from 'react';
import AuthorizationDraftPicker from './AuthorizationDraftPicker.jsx';
import language from './authorizationLanguage.json';
import {printConsent} from './consentPrint.js';

export default function ConsentReviewSign({request,signing,ready,busy,audience,scopes,scope,onScope,documentId,onDocument,jurisdiction,onJurisdiction,authorizationId,onAuthorization,signerName,onName,confirmed,onConfirmed,onReauthenticate,onSign,onRefresh}){
 const personal=['account','journaling','activities'].includes(scope),service=personal?'personal_app':'behavioral_health';
 const [policy,setPolicy]=useState(null),[checking,setChecking]=useState(false),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 useEffect(()=>{let live=true;setPolicy(null);setError('');if(!jurisdiction){setChecking(false);return()=>{live=false;};}setChecking(true);
  request('me/consent/scope-readiness?scope='+encodeURIComponent(scope)+'&jurisdiction='+encodeURIComponent(jurisdiction)+'&service_class='+service).then(r=>{if(live)setPolicy(r);}).catch(e=>{if(live)setError(e.message||'Consent requirements could not be loaded.');}).finally(()=>{if(live)setChecking(false);});return()=>{live=false;};
 },[request,scope,jurisdiction,service,revision]);
 const formAudience=personal?(signing?.registration_audience||(audience==='youth'?'youth':'adult')):audience;
 const documents=(signing?.documents||[]).filter(d=>d.audience===formAudience&&d.scopes?.includes(scope)&&(d.scope_contexts?.[scope]||'behavioral_health')===service);
 const selected=documents.find(d=>d.id===documentId);
 const current=policy?.scope===scope&&policy?.jurisdiction===jurisdiction&&policy?.service_class===service;
 const eligible=current&&policy.self_signing_eligible===true;
 useEffect(()=>{if(documents.length===1&&!documentId)onDocument(documents[0].id);},[documentId,documents.map(d=>d.id).join('|'),onDocument]);
 const blockers=[];
 if(!ready)blockers.push('Your consent information is loading.');
 if(signing?.signing_enabled!==true)blockers.push('Signature submission is not enabled in this build.');
 if(personal&&ready&&!signing?.profile_registered)blockers.push('Save your First Name, Last Name, date of birth and location in My Profile. You do not need a care-profile link.');
 if(!personal&&ready&&!signing?.profile_linked)blockers.push('This clinical or record-sharing purpose needs its own care-profile and authority checks. Personal app consent is available separately.');
 if(!jurisdiction)blockers.push('Select your location.');
 if(checking)blockers.push('Checking the requirements for this consent.');
 if(error)blockers.push(error);
 if(current&&!eligible)blockers.push(policy.policy?.reason||'This purpose has a separate consent requirement.');
 if(ready&&!documents.length)blockers.push(personal?'No published personal-use form is available for this age and purpose yet. A guardian or clinical form cannot be substituted.':'No applicable published form is available for this purpose.');
 if(documents.length&&!selected)blockers.push('Select the form you want to sign.');
 if(signing?.storage?.signature_evidence===false)blockers.push('Consent saving is unavailable. Refresh and try again.');
 if(!signerName.first_name?.trim()||!signerName.last_name?.trim())blockers.push('Enter your First Name and Last Name.');
 if(!confirmed)blockers.push('Read the selected form and check the agreement below.');
 if(scope==='data_sharing'&&!authorizationId)blockers.push('Select the completed information-sharing authorization.');
 const complete=signing?.signing_enabled===true&&ready&&eligible&&selected&&signing?.storage?.signature_evidence!==false&&signerName.first_name?.trim()&&signerName.last_name?.trim()&&confirmed&&(scope!=='data_sharing'||authorizationId);
 return <section className="consent-card" id="consent-sign"><div className="consent-section-label">REVIEW &amp; SUBMIT CONSENT</div><h2>Review &amp; Submit Consent</h2>
 <p>{personal?'Read your personal-use form and submit it from your signed-in account. No parent, guardian, provider connection or independent reviewer is required for this personal acknowledgment.':'This purpose has separate clinical or information-sharing requirements. It does not determine whether you can record your personal app consent.'}</p>
 <label>Consent purpose<select value={scope} onChange={e=>onScope(e.target.value)}>{Object.entries(scopes).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
 <label>Your location<select value={jurisdiction} onChange={e=>onJurisdiction(e.target.value)}><option value="">Select state or district</option>{Object.keys(language.jurisdictions).map(code=><option key={code} value={'US-'+code}>{code}</option>)}</select></label>
 <label>Consent form<select value={selected?.id||''} onChange={e=>onDocument(e.target.value)}><option value="">{documents.length?'Select a form':'No published form for this selection'}</option>{documents.map(d=><option key={d.id} value={d.id}>{d.title} - version {d.version}</option>)}</select></label>
 {selected&&<article><h3>{selected.title}</h3><p>Version {selected.version}</p><div style={{whiteSpace:'pre-wrap'}}>{selected.body}</div><button type="button" onClick={()=>printConsent({title:selected.title,body:selected.body,metadata:[`Version: ${selected.version}`,`Consent purpose: ${scope.replaceAll('_',' ')}`,'Unsigned review copy']})}>Print this consent</button></article>}
 {scope==='data_sharing'&&<AuthorizationDraftPicker request={request} jurisdiction={jurisdiction} value={authorizationId} onChange={onAuthorization}/>}
 <PersonNameFields value={signerName} onChange={onName} prefix="Signer "/>
 <label><input type="checkbox" checked={confirmed} onChange={e=>onConfirmed(e.target.checked)}/> I have read this form and choose to sign it for the selected purpose.</label>
 {!personal&&<button type="button" disabled={!onReauthenticate||busy} onClick={onReauthenticate}>Confirm identity for this clinical or sharing consent</button>}
 {blockers.length>0&&<div role="status" aria-live="polite"><h3>Before submitting</h3><ul>{[...new Set(blockers)].map(text=><li key={text}>{text}</li>)}</ul></div>}
 <button type="button" disabled={busy||!complete} onClick={onSign}>{busy?'Submitting.':'Submit Consent'}</button>
 <button type="button" disabled={busy||checking} onClick={()=>{setRevision(n=>n+1);onRefresh?.();}}>Refresh consent information</button>
 </section>;
}

