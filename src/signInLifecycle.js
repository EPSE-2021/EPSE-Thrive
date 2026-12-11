// A failed redirect response must not permanently block a new user-initiated sign-in.
// Initialization failures still reject: no authentication operation runs before initialization.
export async function initializeSignIn(client,onRedirectError){
 await client.initialize();
 try{return await client.handleRedirectPromise();}
 catch(error){onRedirectError(error);return null;}
}

// Routing hints select an already configured provider; they grant no EPSE access.
export function interactiveSignInRequest(scope,method='choose',fresh=false){
 // This tenant rejects domain_hint=google (AADSTS90023). Preserve its
 // configured Google provider through the broker's explicit Google choice.
 let prompt='select_account';
 if(fresh||method==='email'||method==='google')prompt='login';
 else if(method==='email_signup')prompt='create';
 return {
  scopes:[scope],
  // Switching accounts must show a choice, not force a generated broker username
  // through local password authentication. Fresh signing confirmation is retained.
  // For Google, do not stop at the broker's remembered-account picker, which
  // can resume a different provider for an address also used with Microsoft.
  // A fresh broker page exposes the existing Google choice without reusing
  // a remembered account from a different provider. Microsoft uses the account picker.
  prompt,
  ...(fresh?{claims:JSON.stringify({id_token:{auth_time:{essential:true}}})}:{})
 };
}

export async function beginInteractiveSignIn(client,request){
 const previous=client.getActiveAccount();
 // MSAL otherwise supplies its active account as a login hint. Keep all cached
 // accounts/tokens, but do not submit a synthetic customer UPN to a password flow.
 client.setActiveAccount(null);
 try{return await client.loginRedirect(request);}
 catch(error){client.setActiveAccount(previous);throw error;}
}
