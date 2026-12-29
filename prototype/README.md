# Guardian Angel intake demo

Open the [Stockholm demo](https://13-62-214-160.sslip.io/) and choose a fictional story. Confirm the affected areas and priority, answer the shoulder and back questions, and review the summary. Editing an answer in the summary updates the same response. An edit after confirmation requires another confirmation.

Version 2 draws on the shoulder and back pain and injury sheets in the interview workbook. The interviewer training document informs the order of the intake and review. This subset skips unresolved choices, self-examination, treatment and escalation logic. Only built-in synthetic choices are available. Session state lives in the browser, with separate storage for each questionnaire version. A roll back or forward restores access to the corresponding version's saved session on that browser.

## Run and test

From the repository root, run `python3 -m http.server 8080 --directory prototype`. With Python Playwright and Chromium installed, run `python3 prototype/smoke.py http://localhost:8080`.

## Lightsail releases

Git tags identify each source release. On the Stockholm host, each published release has its own root-owned directory under `/srv/guardian-angel-demo/releases/`. Caddy serves the directory pointed to by `/srv/guardian-angel-demo/current`.

For a new release, prepare a fresh directory with `index.html`, `app.js`, and `style.css` from the matching tag. Upload it under a new version directory. Retain preceding releases. On the server:

```sh
sudo /usr/local/sbin/guardian-angel-release list
sudo /usr/local/sbin/guardian-angel-release switch v1.0.0
sudo /usr/local/sbin/guardian-angel-release switch v2.0.0
```

The switch replaces the symlink atomically without a Caddy restart. Verify with the live HTTPS URL and the smoke test for the selected tag. Application releases do not capture server configuration or operating system changes.

### Browser version picker

The main URL serves the active release. The picker uses separate URLs such as
`/versions/v1.0.0/` and `/versions/v2.0.0/`, so selecting a version does not
change the default for anyone else. Previously saved browser state remains
available because both URLs use the same origin and the app's existing
version-specific storage keys.

The version picker is shared hosting code under `prototype/hosting/`. Install
`version-picker.css` in `/srv/guardian-angel-demo/` and use the provided
`Caddyfile` on the existing demo host. Run `build-version-picker.py` as root
after uploading each new release. It lists complete numbered releases and
generates their `demo.html` entry pages without changing the tagged assets.
Caddy picks up newly generated pages without a reload.

Add a short Hebrew note for each new version in `prototype/hosting/release-notes.json`.
Install that file alongside `version-picker.css` before regenerating the picker.
The notes appear on hover and keyboard focus. A release without a note shows a
placeholder until its note is added.
