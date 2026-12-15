# Guardian Angel intake demo

Open the [Stockholm demo](https://13-62-214-160.sslip.io/) and choose one of the three fictional stories. The story suggests initial areas using a fixed mapping. The tester confirms the list and priority, answers the versioned shoulder and back questions, and reviews the summary.

The browser stores only selections from the built-in fixtures under `he-intake-1`. Reset clears the active selections. There are no free-text fields, outbound form submissions, external models, patient identifiers, analytics, or application database. The question tree is for prototype review and requires clinical approval before patient use.

## Run locally

Run `python3 -m http.server 8080 --directory prototype` from the repository root, then open `http://localhost:8080`.

Install the Python Playwright package and Chromium, then run `python3 prototype/smoke.py http://localhost:8080`.

## Deployment

Caddy serves the three static assets on the existing Stockholm Lightsail prototype instance. Its HTTPS hostname resolves to a Lightsail static address. Deploy by uploading the assets to a fresh release directory under `/srv/guardian-angel-demo/`, then atomically switching the `current` symlink. Roll back by switching the symlink to the preceding release. The test does not require AWS credentials and can target the deployed HTTPS URL.
