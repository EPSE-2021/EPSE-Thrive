import PersonNameFields from './PersonNameFields.jsx';
import {printConsent} from './consentPrint.js';
import AuthorizationDraftPicker from './AuthorizationDraftPicker.jsx';
import AuthorizationPreview from './AuthorizationPreview.jsx';
import authorizationLanguage from './authorizationLanguage.json';
import React,{useEffect,useState,useRef} from 'react';
const empty=relationshipId=>({authorization_draft_id:null,relationship_id:relationshipId||'',notice_id:'',scope:'data_sharing',jurisdiction:'',signer_first_name:'',signer_last_name:'',confirmed:false});
export default function GuardianSigning({request,onReauthenticate,showEmpty=true,onSigned,relationshipId}){
 const [targets,setTargets]=useState([]),[documents,setDocuments]=useState([]),[catalog,setCatalog]=useState([]),[form,setForm]=useState(()=>empty(relationshipId));
 const [ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState(''),[revision,setRevision]=useState(0),[storage,setStorage]=useState(null),[catalogError,setCatalogError]=useState('');
 const pending=useRef(null);
 useEffect(()=>{let live=true;setReady(false);setError('');Promise.all([request('me/consent/guardian-targets'),request('me/consent/signing-readiness')]).then(([t,r])=>{if(live){setTargets(t);setDocuments(r.documents.filter(d=>d.audience==='guardian'));setStorage(r.storage);setReady(true);}}).catch(e=>{if(live)setError(e.message||'Guardian signing readiness could not be loaded.');});return()=>{live=false;};},[request,revision]);
 useEffect(()=>{let live=true;setCatalogError('');request('me/consent/guardian-documents').then(rows=>{if(live)setCatalog(rows);}).catch(e=>{if(live)setCatalogError(e.message||'Document review status could not be loaded.');});return()=>{live=false;};},[request,revision]);
 useEffect(()=>{setForm(empty(relationshipId));pending.current=null;setMessage('');},[relationshipId]);
 const relationships=targets.filter(t=>!relationshipId||t.relationship_id===relationshipId);
 const available=documents.filter(d=>Array.isArray(d.scopes)&&d.scopes.includes(form.scope));
 const selected=available.find(d=>d.id===form.notice_id);
 const authority=relationships.some(t=>t.relationship_id===form.relationship_id);
 const change=(key,value)=>{setMessage('');setForm(f=>({...f,[key]:value,...(key==='relationship_id'?{notice_id:'',authorization_draft_id:null,signer_first_name:'',signer_last_name:''}:{}),...(key==='scope'?{notice_id:'',authorization_draft_id:null}:{}),...(key==='jurisdiction'?{authorization_draft_id:null}:{}),confirmed:key==='confirmed'?value:false}));};
 const submit=async e=>{e.preventDefault();setBusy(true);setError('');setMessage('');try{
  if(!authority||!selected)throw new Error('Refresh and select a verified relationship and approved scope-specific document.');
  const payload={...form,authorization_draft_id:form.scope==='data_sharing'?form.authorization_draft_id:null};
  const fingerprint=JSON.stringify(payload);if(pending.current?.fingerprint!==fingerprint)pending.current={fingerprint,payload:{...payload,client_key:crypto.randomUUID()}};
  const result=await request('me/consent/guardian-signatures',{method:'POST',body:pending.current.payload});pending.current=null;
  setMessage(result.status==='active'?'This signature is already active. Review current permissions for its approved scope.':'Guardian signature saved for independent review. No record access has been activated.');
  setForm(f=>({...f,confirmed:false}));onSigned?.();
 }catch(e){setError(e.message);}finally{setBusy(false);}};
 if(!showEmpty&&ready&&!targets.length)return null;
 return <section className="consent-card"><div className="consent-section-label">03 � REVIEW &amp; SIGN</div><h2>Sign as a guardian</h2><p>Use your own account. Only active guardian relationships with recorded consent authority appear here.</p>
 {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}{!ready&&!error&&<p role="status">Loading guardian signing requirements.</p>}
 <button type="button" disabled={busy} onClick={()=>setRevision(n=>n+1)}>Refresh guardian signing requirements</button>
 {ready&&!relationships.length&&<p>No authorized guardian relationship is available for this selection. Adding contact details does not create signing authority.</p>}
 {storage&&!storage.signature_evidence&&<p role="status">Signature evidence storage is awaiting the pending local database update. Review the forms now; no update has been run.</p>}
 <form onSubmit={submit} className="personal-goal-form">
 <label>Relationship to the selected child<select required value={form.relationship_id} onChange={e=>change('relationship_id',e.target.value)}><option value="">Select relationship</option>{relationships.map(t=><option key={t.relationship_id} value={t.relationship_id}>{t.relationship_type.replaceAll('_',' ')} � profile {t.individual_id.slice(0,8)} � authority verified</option>)}</select></label>
 <label>Scope<select value={form.scope} onChange={e=>change('scope',e.target.value)}>{['account','journaling','activities','assessment','data_sharing','research','crisis_contact'].map(s=><option key={s} value={s}>{s.replaceAll('_',' ')}</option>)}</select></label>
 <label>Guardian consent document<select required value={selected?.id||''} onChange={e=>change('notice_id',e.target.value)}><option value="">{!ready?'Loading documents.':available.length?'Select approved document':'No approved guardian document for this scope'}</option>{available.map(d=><option key={d.id} value={d.id}>{d.title} - {d.version}</option>)}</select></label>
 {ready&&!available.length&&<p role="status">No approved, effective guardian document covers the selected scope. Draft language below remains available for review.</p>}
 {selected&&<article><h3>{selected.title}</h3><p>Version {selected.version} � {form.scope.replaceAll('_',' ')}</p>{selected.approval_kind==='project_owner'&&<p>Form approved by the project owner.</p>}<div style={{whiteSpace:'pre-wrap'}}>{selected.body}</div><button type="button" onClick={()=>printConsent({title:selected.title,body:selected.body,metadata:[`Version: ${selected.version}`,`Scope: ${form.scope}`,`Jurisdiction: ${form.jurisdiction||'Not selected'}`,'Unsigned guardian review copy']})}>Print this consent</button></article>}
 <label>Service jurisdiction<select required value={form.jurisdiction} onChange={e=>change('jurisdiction',e.target.value)}><option value="">Select state or district</option>{Object.keys(authorizationLanguage.jurisdictions).map(code=><option key={code} value={'US-'+code}>{code}</option>)}</select></label>
 {form.scope==='data_sharing'&&<AuthorizationDraftPicker request={request} capacity="guardian" individualId={relationships.find(t=>t.relationship_id===form.relationship_id)?.individual_id} relationshipId={form.relationship_id} jurisdiction={form.jurisdiction} value={form.authorization_draft_id} onChange={value=>change('authorization_draft_id',value||null)}/>}
 <PersonNameFields prefix="Guardian " value={{first_name:form.signer_first_name,last_name:form.signer_last_name}} onChange={name=>setForm(f=>({...f,signer_first_name:name.first_name,signer_last_name:name.last_name,confirmed:false}))}/>

 <label><input type="checkbox" checked={form.confirmed} onChange={e=>change('confirmed',e.target.checked)}/> I reviewed this document and intend to sign as the authorized guardian.</label>
 <button type="button" disabled={busy||!onReauthenticate} onClick={onReauthenticate}>Confirm my identity</button>
 <button disabled={!ready||busy||!authority||!selected||storage?.signature_evidence===false||(form.scope==='data_sharing'&&!form.authorization_draft_id)||!form.jurisdiction||!form.confirmed||(!form.signer_first_name.trim()||!form.signer_last_name.trim())}>{busy?'Submitting.':'Submit guardian signature for review'}</button></form>
 <details><summary>Guardian draft language and document review status</summary><AuthorizationPreview initialKind="guardian"/>{catalogError&&<p role="alert">{catalogError}</p>}{catalog.map(d=><details key={d.id}><summary>{d.title} � {d.version}</summary>{d.owner_approved?<p>Project owner approval recorded � Effective date: {d.effective_from||'Not set'}. Separate legal/clinical form approval is not required by the current project approval policy.</p>:<p>Form approval not recorded � Effective date: {d.effective_from||'Not set'}</p>}<article style={{whiteSpace:'pre-wrap'}}>{d.body}</article></details>)}</details>
 </section>;
}

