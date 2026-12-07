# Customer feedback module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) MSG-08, SERV-05, HR-03–04 and acceptance scenarios 5/7; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 9–10; [Messaging phase specification](../messaging/SPEC.md) section 8. Messaging delivers invitations; this module owns questions, answers, and follow-up actions.

**Status:** Functional draft. Scores and action thresholds not stated by the source remain configurable/open.

## Moments, responses, and ownership

| Moment | Required answer | Result |
| --- | --- | --- |
| First survey/meeting | 1–5 stars and optional comment | Link to Person, Lead, stage, staff; poor score alerts manager and creates callback. |
| Installation completion | 1–5 stars, on-time/tidy yes/no, comment | Link to Project/Installation and team; poor result creates Ticket and alerts technical head. |
| Ticket closure | Resolved yes/no, 1–5 stars, comment | Link to Ticket/engineer; unresolved offers reopening and alerts support head. |
| Lost | Selected loss reason and optional comment | Link to Lead/Lost transition and loss report. |
| 90 days after installation | 0–10 recommendation score and comment | 9–10 may prompt referral; low score prompts support follow-up. |

The source event and question/template version identify one feedback request. Store request/send/response times, channel, Person, linked Lead/Project/Ticket, stage, responsible staff, answers, consent decision, and subsequent action IDs. A repeat callback/request must not duplicate a Ticket or manager task. Responses appear on the authorized customer timeline.

BESS installation completion may use the existing installation question set when an Installation record is completed. OMN is a separate Service work record, so Complaint Ticket closure questions do not fire on OMN closure. A possible OMN completion feedback moment, its question scale, trigger, and poor-result action remain open. If an OMN capacity sale leads to an installation, link that installation's feedback to its Upsell Lead and original OMN work record without sending duplicate requests for one completion event.

## Scoring, access, and acceptance

Report averages by staff member, team, city, and moment with a defined denominator and reporting period. HR/Performance may use only feedback for work the employee controlled, with source drill-down. Restricted comments and contact details obey role/city policy; customer-facing forms reveal no internal scorecard or private staff data. FastAPI checks source relationship and one-time response token; React provides request history, response view, manager callback, and trend drill-down.

Acceptance: all five moments generate the configured question, responses link to the right Person/staff/stage, poor installation feedback creates one Ticket, unresolved service feedback presents reopening, and every scorecard feedback measure opens its source answers. **Open:** poor/low thresholds, multiple staff attribution, anonymous response policy, no-response timing, reopened Ticket feedback, referral consent, and whether a customer may revise an answer.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Messaging, reminders, and feedback module specification (draft)

#### 8. Feedback requests, answers, and actions

| Moment | Questions and scale | Resulting action |
| --- | --- | --- |
| First completed survey/meeting | 1–5 stars and comment. | Low score alerts manager and creates callback task. |
| Installation completed | 1–5 stars, on-time and tidy answers, comment. | Low score creates a Complaint Ticket and alerts technical head. |
| Ticket closure | Resolved yes/no, 1–5 stars, comment. | `No` offers reopening and alerts support head. The customer-confirmed Closed/no-response policy is **open**. |
| Lead Lost | Selected loss reason from Lead plus optional comment. | Link answer to Lead and loss reporting; do not replace the mandatory Lead loss reason. |
| 90 days after installation | 0–10 recommendation score and comment. | Scores 9–10 may prompt a referral; low scores prompt support follow-up. |

Feedback request and answer link to Person, business record, stage/moment, and staff member. **Proposed:** use `moment + source_record_id + person_id` to avoid a second request on retries. Record request status, sent time, response time, question version, answer, and any alert/task/ticket created. Show feedback history on the relevant profile and averages by staff, team, and city. Thresholds for poor/low scores, referral invitation rules, whether Lost feedback is automatically sent, and ticket no-response closure are **open**. STOP and channel consent apply to automated feedback requests.
