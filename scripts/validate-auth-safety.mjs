import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync('src/ThriveApp.jsx','utf8');
assert.doesNotMatch(html,/simulateMicrosoftAuth|simulateGoogleAuth|handleMicrosoftLogin|handleGoogleLogin/);
assert.doesNotMatch(html,/email\.includes|type=["']password["']/);
assert.match(html,/accountMode!=="demo"/);
assert.match(html,/DEMO_USERS\.some/);
assert.match(html,/onSignIn\(\{\.\.\.user, accountMode:"demo"\}\)/);
assert.doesNotMatch(html,/identityUnavailable|Coming soon/);
for (const method of ['microsoft','google','email']) {
  assert.ok(html.includes('onAccountSignIn("'+method+'")'),method+' sign-in is disconnected');
}
assert.match(html,/explore:<ExploreCreate\/>/);
console.log('PASS: provider impersonation removed; fictional accounts isolated; Explore & Create preserved');

