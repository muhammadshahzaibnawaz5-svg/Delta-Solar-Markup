# Customer feedback module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) MSG-08, SERV-05, HR-03–04 and build phase 3; [Messaging phase plan](../messaging/PLAN.md). Detailed behavior: [SPEC.md](SPEC.md).

## Goal and boundary

Request, store, and act on feedback after the first meeting, installation, ticket closure, Lost, and 90 days after installation. Messaging delivers invitations; Feedback owns questions, answers, actions, and score source records.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Question catalog | Moment/version, scale, optional comments, linked Person/record/staff | Response opens the correct source event and timeline. |
| B. Requests and answers | One request per eligible event, response capture and secure token | Retry never creates duplicate answer or action. |
| C. Poor-result actions | Manager callback, technical Ticket, support reopen, referral/support path | Poor installation answer creates one Ticket; unresolved service answer offers reopen. |
| D. Reporting | Scores by moment/person/team/city, HR source drill-down | Scorecard feedback measure opens its contributing answers under role scope. |

## Dependencies and decisions

Lead/Project/Service supply completion events; Messaging handles consent, quiet hours, and delivery; Performance consumes authorized scores. Agree poor/low thresholds, attribution for multiple staff, no-response and correction policy, referral consent, and privacy of comments. The gate is all five feedback moments linked to the right Person, stage, staff, and follow-up action.

For the client-added workflows, link a completed BESS installation to the existing installation feedback moment when applicable. Decide whether OMN inspection/maintenance completion gets a separate feedback request and how to measure it; it does not inherit Complaint closure feedback automatically.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Messaging, reminders, and feedback module plan (draft)

#### 4. Feedback workflow

| Moment | Response | Action |
| --- | --- | --- |
| After first survey/meeting | 1–5 stars and comment | Poor score alerts manager and creates callback task. |
| After installation | 1–5 stars, on-time/tidy answers, comment | Poor score creates ticket and alerts technical head. |
| After ticket closure | Resolved yes/no, 1–5 stars, comment | Not resolved offers reopening and alerts support head. |
| Lost lead | Selected loss reason and comment | Record against lead and loss reporting. |
| 90 days after installation | 0–10 recommendation score and comment | Scores 9–10 may prompt referral; low scores prompt support follow-up. |

Each answer links to the Person, relevant lead/customer/ticket, stage or moment, and staff member. Show feedback history on the record and averages by staff member, team, and city. Thresholds for "poor" and "low" and the referral invitation rule are configurable. The ticket Closed/confirmation timing remains an open decision in the [Complaints requirements](../complaints/REQUIREMENTS.md).
