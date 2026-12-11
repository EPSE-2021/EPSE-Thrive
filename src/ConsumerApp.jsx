import React, {useEffect, useState, useCallback} from "react";
import {PublicClientApplication, InteractionRequiredAuthError} from "@azure/msal-browser";
import StaffOnboarding from "./StaffOnboarding.jsx";
import DemoApp from "./ThriveApp.jsx";
import {initializeSignIn, interactiveSignInRequest, beginInteractiveSignIn} from "./signInLifecycle.js";

const enabled = import.meta.env.VITE_CONSUMER_AUTH_ENABLED === "true";
const clientId = import.meta.env.VITE_CIAM_CLIENT_ID;
const tenantId = import.meta.env.VITE_CIAM_TENANT_ID;
const subdomain = import.meta.env.VITE_CIAM_SUBDOMAIN;
const apiScope = import.meta.env.VITE_CIAM_API_SCOPE;
const apiBase = import.meta.env.VITE_API_BASE_URL;
const configured = Boolean(clientId && tenantId && subdomain);
const hasAccountService = Boolean(apiScope && apiBase);
let redirectError;
let identity;
let ready;
function getIdentity() {
  if (!configured) throw new Error("Customer sign-in configuration is incomplete.");
  if (!identity) {
    identity = new PublicClientApplication({
      auth: {clientId, authority: `https://${subdomain}.ciamlogin.com/${tenantId}`,
        knownAuthorities: [`${subdomain}.ciamlogin.com`],
        redirectUri: window.location.origin + import.meta.env.BASE_URL,
        postLogoutRedirectUri: window.location.origin + import.meta.env.BASE_URL,
        navigateToLoginRequestUrl: false},
      cache: {cacheLocation: "sessionStorage"}
    });
    ready = initializeSignIn(identity, error => {redirectError = error;});
  }
  return {identity, ready};
}
export default function ConsumerApp() {
  const [demo,setDemo] = useState(false);
  const [accountTools,setAccountTools] = useState(false);
  const [account,setAccount] = useState(null);
  const [verified,setVerified] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  useEffect(() => {
    if (!enabled || !configured) return;
    let active=true;
    try {
      const {identity,ready}=getIdentity();
      ready.then(result => {
        const cached = identity.getAllAccounts();
        const selected = result?.account || (!redirectError && (identity.getActiveAccount() || (cached.length === 1 && cached[0])));
        if (selected) identity.setActiveAccount(selected);
        if(active) {
          setAccount(selected || null);
          if (redirectError) setError("Sign-in was interrupted. Choose your sign-in method to try again.");
        }
      }).catch(() => {if(active)setError("Sign-in could not be completed. Please try again.");});
    } catch {setError("Customer sign-in configuration needs attention.");}
    return()=>{active=false;};
  },[]);
  const signIn=async(method)=>{
    setBusy(true); setError("");
    try {
      const {identity,ready}=getIdentity();
      await ready;
      redirectError = null;
      await beginInteractiveSignIn(identity, interactiveSignInRequest(hasAccountService ? apiScope : "openid", method));
    } catch {setError("Sign-in could not start. Please try again.");setBusy(false);}
  };
  const request=useCallback(async(path, options={})=>{
    if (!hasAccountService) throw new Error("The account service has not been connected.");
    const destination = new URL(apiBase.endsWith("/") ? apiBase : apiBase + "/");
    const loopback = host => ["localhost","127.0.0.1"].includes(host);
    if (destination.protocol !== "https:" &&
        !(destination.protocol === "http:" && loopback(destination.hostname) && loopback(window.location.hostname))) {
      throw new Error("The account service must use HTTPS.");
    }
    const {identity,ready}=getIdentity();await ready;
    let result;
    try {result=await identity.acquireTokenSilent({account,scopes:[apiScope]});}
    catch(err) {
      if(err instanceof InteractionRequiredAuthError) {
        await identity.acquireTokenRedirect({account,scopes:[apiScope]});
        throw new Error("Complete sign-in to continue.");
      }
      throw err;
    }
    const response=await fetch(new URL(path,destination),{
      method:options.method||"GET",headers:{Authorization:`Bearer ${result.accessToken}`,
        ...(options.body?{"Content-Type":"application/json"}:{})},
      ...(options.body?{body:JSON.stringify(options.body)}:{}),cache:"no-store",credentials:"omit"});
    if(!response.ok) {
      let detail;try {detail=(await response.json()).detail;} catch {}
      throw new Error(typeof detail==="string"?detail:"The account service could not complete the request.");
    }
    return response.json();
  },[account]);
  const verify=async()=>{
    setBusy(true);setError("");setVerified(false);
    try {
      const profile=await request("me");
      if(profile.account_mode!=="consumer"||!profile.subject) throw new Error("Invalid account response");
      setVerified(true);
    } catch {setError("Your account service could not be verified. Please try again.");}
    finally {setBusy(false);}
  };
  const signOut=async()=>{
    setAccountTools(false);setDemo(false);setBusy(true);setVerified(false);setError("");
    try {const {identity,ready}=getIdentity();await ready;await identity.logoutRedirect({account});}
    catch {setBusy(false);setError("Sign-out could not complete. Please try again.");}
  };
  if (!enabled) return <DemoApp/>;
  if (demo) return <>
    <DemoApp onAccountSignOut={account ? signOut : undefined}/>
    <button onClick={()=>setDemo(false)} style={{position:"fixed",bottom:12,right:12,zIndex:9999}}>
      {account ? "Return to my account" : "Return to sign-in"}
    </button>
  </>;
  if (!account && configured) return <DemoApp onAccountSignIn={signIn} busy={busy} error={error}/>;
  if (account && !accountTools) return <DemoApp key={account.homeAccountId}
    accountLabel={account.name || account.username || "Signed in"}
    onAccountSignOut={signOut} error={error}
    onOpenAccount={hasAccountService ? ()=>setAccountTools(true) : undefined}/>;
  return <main style={{height:"100vh",overflowY:"auto",background:"linear-gradient(135deg,#2F3E9E,#00B8A9)",display:"grid",placeItems:"center",padding:24}}>
    <section style={{background:"white",padding:32,borderRadius:18,maxWidth:480,width:"100%"}}>
      <h1>EPSE-Thrive</h1>
      {account ? <>
        <h2>Your account is signed in</h2>
        <p>{account.name || account.username}</p>
        <button onClick={()=>setAccountTools(false)}>Return to Home</button>
        {hasAccountService&&<>
          <p>{verified?"The EPSE-Thrive account service verified your sign-in.":"Verify the connection to your EPSE-Thrive account service."}</p>
          <button disabled={busy} onClick={verify}>Verify account connection</button>
        </>}
        <button disabled={busy} onClick={signOut}>Sign out</button>
        {verified&&<StaffOnboarding request={request}/>}
      </> : <>
        <h2>Account sign-in needs configuration</h2>
        <button onClick={()=>setDemo(true)}>Explore prototype profiles</button>
      </>}
      {error&&<p role="alert">{error}</p>}
    </section>
  </main>;
}
