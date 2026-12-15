# Product scope
## Flow
1. Import appointment from Odoro via webhook if available, otherwise poll every 15 minutes subject to API agreement. Deduplicate updates and handle cancellations.
2. Send WhatsApp and SMS link between 07:00–21:00 Israel time. Track delivery and completion. If WhatsApp unavailable or no intake started two days before visit, queue telephone fallback; confirm additional triggers with clinic.
3. Hebrew visual interview: free narrative, extract proposed problems, patient confirms/edits/prioritizes, touch body map with front/back and laterality, symptom tags, then versioned anatomical and trauma question trees. Support speech/text, optional tutorial, progress and resume. Avoid repeated questions; clarify ambiguity and return gently to current problem.
4. Telephone fallback 09:00–19:00: disclose automated system and human review, request consent and availability for up to 20 minutes; retry after several hours for refusal of timing, unclear response or disconnect; distinguish opt-out from postponement. Cap attempts (clinic approval needed).
5. Day-before WhatsApp and telephone reminder; suppress canceled appointments.
6. CRM shows identity, appointment date/time/clinic, completion, answers, editable clinical summary and unresolved items. Clinician reviews before visit.
## MVP
Shoulder and back, trauma/non-trauma and multi-region examples; synthetic cases first. Mobile/tablet RTL, central mannequin, small avatar, dynamic problem list, live summary. No diagnosis, clinical scoring or treatment recommendations.
## Acceptance
Measure decomposition accuracy, confirmation corrections, duplicate questions, clarification success, completion/abandonment and source fidelity. Clinical owner approves question trees and summary examples.