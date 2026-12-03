import { PublicClientApplication } from "@azure/msal-browser";

const env = import.meta.env;
const apiBase = (env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, "");
const apiScope = (env.VITE_ENTRA_API_SCOPE || "").trim();
const tenantId = (env.VITE_ENTRA_TENANT_ID || "").trim();
const clientId = (env.VITE_ENTRA_CLIENT_ID || "").trim();
const authority = (env.VITE_ENTRA_AUTHORITY || (tenantId ? `https://login.microsoftonline.com/${tenantId}` : "")).trim();
const redirectUri = (env.VITE_ENTRA_REDIRECT_URI || `${window.location.origin}${window.location.pathname}`).trim();
const entraConfigured = Boolean(apiBase && apiScope && clientId && authority && redirectUri);
const localAuthEnabled = Boolean(env.DEV && env.VITE_LOCAL_AUTH_ENABLED === "true");

window.EPSE_LOCAL_AUTH_ENABLED = localAuthEnabled;
window.EPSE_ENTRA_CONFIGURED = entraConfigured;

const emit = (name, detail = {}) => window.dispatchEvent(new CustomEvent(name, { detail }));
const notifyError = (message) => emit("epse:auth-error", { message });
let client;
let clientInitialization;
let lastAuthenticatedDetail = null;
let localTokenActive = false;
let localDevToken = null;
let activeAccessToken = null;
let activeAccount = null;
let selectedOrganizationId = null;

function ensureClient() {
  if (!entraConfigured) {
    throw new Error("Entra sign-in is not configured. Use the local synthetic token path in local development, or configure the Entra client, API scope, authority, redirect URI, and API URL.");
  }
  if (!client) {
    client = new PublicClientApplication({
      auth: {
        clientId,
        authority,
        redirectUri,
        postLogoutRedirectUri: redirectUri,
        navigateToLoginRequestUrl: true,
      },
      cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false,
      },
    });
  }
  return client;
}

async function initializeClient(app) {
  clientInitialization ||= app.initialize();
  return clientInitialization;
}

async function readProfile(accessToken, account, organizationId = selectedOrganizationId) {
  const headers = { Authorization: `Bearer ${accessToken}`, Accept: "application/json" };
  if (organizationId) headers["X-Organization-ID"] = organizationId;
  const response = await fetch(`${apiBase}/me`, {
    method: "GET",
    headers,
    credentials: "omit",
    cache: "no-store",
  });
  if (!response.ok) {
    const message = response.status === 401
      ? "The API did not accept this identity. Ask an administrator to link the verified Entra issuer and subject to the existing EPSE account."
      : response.status === 403
        ? "This account is authenticated but does not have the EPSE profile permission."
        : `EPSE profile request failed (${response.status}).`;
    throw new Error(message);
  }
  const profile = await response.json();
  if (!profile || typeof profile.user_id !== "string" ||
      !Array.isArray(profile.roles) || !Array.isArray(profile.permissions)) {
    throw new Error("The EPSE API returned an incomplete profile response.");
  }
  const organizationResponse = await fetch(`${apiBase}/me/organizations`, {
    method: "GET", headers, credentials: "omit", cache: "no-store",
  });
  if (!organizationResponse.ok) throw new Error(`Organization memberships could not be loaded (${organizationResponse.status}).`);
  const organizationData = await organizationResponse.json();
  if (!Array.isArray(organizationData.organizations)) throw new Error("The EPSE API returned an incomplete organization list.");
  activeAccessToken = accessToken;
  activeAccount = account;
  selectedOrganizationId = profile.organization_id || organizationData.selected_organization_id || null;
  lastAuthenticatedDetail = {
    profile,
    account: account ? { name: account.name || "", username: account.username || "" } : null,
    organizations: organizationData.organizations,
  };
  emit("epse:authenticated", lastAuthenticatedDetail);
}

async function acquireAndLoad(account) {
  const app = ensureClient();
  const result = await app.acquireTokenSilent({ account, scopes: [apiScope] });
  await readProfile(result.accessToken, account);
}

async function initialize() {
  emit("epse:auth-ready", { entraConfigured, localAuthEnabled });
  if (!entraConfigured) return;

  try {
    const app = ensureClient();
    await initializeClient(app);
    const redirectResult = await app.handleRedirectPromise();
    const account = redirectResult?.account || app.getActiveAccount() || app.getAllAccounts()[0];
    if (account) app.setActiveAccount(account);
    if (account) {
      emit("epse:auth-loading", { loading: true });
      await acquireAndLoad(account);
    }
  } catch (error) {
    notifyError(error instanceof Error ? error.message : "Sign-in could not be completed.");
  } finally {
    emit("epse:auth-loading", { loading: false });
  }
}

window.EPSEAuth = {
  getCurrentProfile() { return lastAuthenticatedDetail; },

  async signIn() {
    emit("epse:auth-error", { message: "" });
    emit("epse:auth-loading", { loading: true });
    try {
      const app = ensureClient();
      await initializeClient(app);
      await app.loginRedirect({
        scopes: [apiScope],
        redirectUri,
        prompt: "select_account",
      });
    } catch (error) {
      emit("epse:auth-loading", { loading: false });
      notifyError(error instanceof Error ? error.message : "Entra sign-in could not be started.");
    }
  },

  async setOrganizationContext(organizationId) {
    if (!lastAuthenticatedDetail) throw new Error("Sign in before choosing an organization.");
    const value = String(organizationId || "").trim() || null;
    const previous = selectedOrganizationId;
    selectedOrganizationId = value;
    try {
      const token = localDevToken || activeAccessToken;
      if (!token) throw new Error("The current API token is unavailable; sign in again.");
      await readProfile(token, activeAccount, value);
    } catch (error) {
      selectedOrganizationId = previous;
      throw error;
    }
  },

  async apiFetch(path, options = {}) {
    let token = localDevToken;
    if (!token) {
      const app = ensureClient();
      await initializeClient(app);
      const account = activeAccount || app.getActiveAccount() || app.getAllAccounts()[0];
      if (!account) throw new Error("Sign in before calling the EPSE API.");
      const result = await app.acquireTokenSilent({ account, scopes: [apiScope] });
      token = result.accessToken;
      activeAccessToken = token;
      activeAccount = account;
    }
    const headers = new Headers(options.headers || {});
    headers.set("Authorization", `Bearer ${token}`);
    if (selectedOrganizationId) headers.set("X-Organization-ID", selectedOrganizationId);
    const endpoint = String(path).startsWith("http") ? String(path) : `${apiBase}/${String(path).split("/").filter(Boolean).join("/")}`;
    return fetch(endpoint, { ...options, headers, credentials: "omit" });
  },

  async signInWithLocalToken(token) {
    if (!localAuthEnabled) throw new Error("Local synthetic-token sign-in is disabled in this build.");
    const value = String(token || "").trim();
    if (!value) throw new Error("Paste a short-lived local development token.");
    emit("epse:auth-loading", { loading: true });
    emit("epse:auth-error", { message: "" });
    try {
      localTokenActive = true;
      localDevToken = value;
      await readProfile(value, null);
    } catch (error) {
      localTokenActive = false;
      localDevToken = null;
      throw error;
    } finally {
      emit("epse:auth-loading", { loading: false });
    }
  },

  async signOut() {
    if (localTokenActive) {
      localTokenActive = false;
      localDevToken = null;
      activeAccessToken = null;
      window.location.reload();
      return;
    }
    if (entraConfigured && client) {
      const app = ensureClient();
      await initializeClient(app);
      await app.logoutRedirect({ account: app.getActiveAccount() || undefined, postLogoutRedirectUri: redirectUri });
      return;
    }
    window.location.reload();
  },
};

initialize();
