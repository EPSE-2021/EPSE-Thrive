import React,{useEffect,useState} from 'react';

export default function ConsentWorkflowStatus({request}){
 const [state,setState]=useState({loading:true}),[revision,setRevision]=useState(0);
 useEffect(()=>{let live=true;setState({loading:true});request('me/consent/signing-readiness').then(data=>{if(live)setState({data});}).catch(error=>{if(live)setState({error:error.message||'Consent readiness could not be checked.'});});return()=>{live=false;};},[request,revision]);
 const storage=state.data?.storage;
 return <div className="consent-workflow-status"><p>Personal app consent is completed in your signed-in account without independent review. Guardian authority, clinical services and access to another person's records have separate requirements.</p>
 {state.loading&&<p role="status">Checking forms and signature readiness.</p>}
 {state.error&&<p role="alert">{state.error}</p>}
 {storage&&<ul><li>Authorization drafts: {storage.authorization_drafts?'Storage ready':'Pending local database update'}</li><li>Signature evidence: {storage.signature_evidence?'Storage ready':'Pending local database update'}</li></ul>}
 {storage&&(!storage.authorization_drafts||!storage.signature_evidence)&&<p role="status">You can review form language now. Saving drafts or submitting signatures still needs the pending database update. No update has been run.</p>}
 {state.data&&<p>Approved, effective documents available: {state.data.documents.length}. A document must also cover the selected scope and signer.</p>}
 <button type="button" disabled={state.loading} onClick={()=>setRevision(n=>n+1)}>Refresh consent readiness</button></div>;
}

