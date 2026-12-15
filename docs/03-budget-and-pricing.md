# Cash budget (USD)
Internal engineering labor excluded from cash spend; track effort separately. Estimates, not vendor quotes.
| Component | Monthly target |
|---|---:|
| Local prototype | $0 infrastructure |
| Lightsail 2GB | $12 |
| Encrypted off-host backup | $1–3 |
| PostgreSQL, Caddy, Docker | $0 incremental license |
| CI and budget alerts | $0 within applicable allowances |
| Initial cloud infrastructure | $13–15 |
Current AWS credit/budget stated as $25; verify eligibility and expiry. Budget alerts are not hard caps.
Prior scenario estimates: 100 appointments $55–90/month; 500 $165–200/month including messaging, AI and voice. Visual-only 500 ~$65–105; voice increment ~$90 (rough estimates, not additive guarantees). Assumes 10% phone fallback, 12-minute interview, one voice reminder per appointment, local SMS target $0.05/segment. At 30% fallback prior estimate adds ~$106/month. Validate actual provider tariffs, Hebrew speech quality, token use, retry rates, taxes and Odoro fees. Track cost per completed interview; use small model for extraction and escalate only when needed. No outsourced development or maintenance assumed. Legal review and security testing costs TBD.
Do not provision paid services without owner approval.