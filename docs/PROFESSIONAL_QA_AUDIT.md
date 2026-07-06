# Professional Quality Assurance Audit

## QA Persona

**Name:** Dr. Mira Valdez, Senior Healthcare QA Lead  
**Focus:** clinical workflow safety, mobile usability, input validation, API contract integrity, and release readiness for a doctor-facing dashboard.

## Executive Assessment

The system has a strong functional foundation, but the QA pass found several issues that could reduce trust in a healthcare workflow: a blank sign-in button caused by a prop mismatch, an unmasked password field, validation utilities that were not consistently enforced, and backend schemas that were not wired into routes. The recommendations below were implemented in this pass.

## Findings And Recommendations

| Area | Finding | Recommendation | Status |
| --- | --- | --- | --- |
| Login UX | The active login screen passed `text` to `ActionButton`, while the component rendered `title`. | Make `ActionButton` support both props and update login to use `title`. | Fixed |
| Login privacy | Password input was not using secure native entry. | Add `secureTextEntry`, username/password hints, and disable autocorrect/capitalization. | Fixed |
| Login validation | The label allowed "Email or Doctor ID", but validation only accepted email. | Add a login identifier validator that accepts valid email or doctor ID. | Fixed |
| Profile validation | Profile save only checked required fields. | Validate email, phone, required fields, and field lengths before saving. | Fixed |
| Referral validation | Referral form used manual checks and no shared schema enforcement. | Reuse centralized referral validation and add field max lengths. | Fixed |
| Consultation validation | SOAP validation displayed the wrong error property. | Display formatted validation errors from the shared utility. | Fixed |
| Clinical inputs | Lab, certificate, prescription, and chat inputs had incomplete limits or sanitization. | Add max lengths and validate/sanitize submit payloads. | Fixed |
| API validation | Backend validation middleware existed but was not attached to Sails request handling. | Add route-aware HTTP middleware before controllers. | Fixed |
| API contract | Backend schemas were narrower than the app's actual sync payloads. | Align doctor, patient, billing, referral, message, lab, SOAP, and certificate schemas with app payloads. | Fixed |
| Expo health | Expo Doctor expected `expo ~55.0.26`, but the app used `~55.0.25`. | Upgrade Expo patch dependency. | Fixed |

## Remaining QA Recommendations

- Add automated tests for validators, login flow, profile save, referral creation, and API 400 responses.
- Add authentication enforcement when this demo backend moves beyond local/demo mode.
- Replace the demo in-memory store with a persistence layer that supports audit trails and recovery.
- Add visual regression screenshots for small mobile widths and larger tablet/desktop web widths.
