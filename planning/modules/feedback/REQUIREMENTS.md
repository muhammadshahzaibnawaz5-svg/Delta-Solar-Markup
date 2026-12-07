# Customer feedback requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Feedback at first meeting, installation, Ticket closure, Lost, and the 90-day installation follow-up.

## Functional requirements

- **MSG-08 — Feedback.** Capture feedback after first survey/meeting (1–5 stars and comment), installation (1–5 stars, on-time/tidy answers, comment), ticket closure (resolved yes/no, 1–5 stars, comment), Lost (reason and comment), and 90 days after installation (0–10 recommendation score and comment). Link answers to person, stage, and staff member; show average scores by staff member, team, and city. Poor first-meeting feedback creates a manager alert/callback; poor installation feedback creates a ticket and alerts technical head; unresolved ticket feedback offers reopening and alerts support head. Scores of 9–10 at 90 days can prompt a referral; low scores prompt support follow-up.

**Client extension note:** BESS installation can use the existing installation feedback moment when applicable. OMN is a separate Service workflow; whether to request feedback after inspection or completed maintenance, and which questions/actions to use, is open. A capacity Upsell linked from OMN follows the existing Upsell/installation moments when they apply. Do not treat OMN completion as Complaint Ticket closure.
- **SERV-05 — Escalation and closure.** Notify engineer at 75% of SLA, support head and manager at 100%, and Director at 150%. Resolution requires notes, photos, and a part list and sends a customer confirmation request. Closure is allowed only after Resolved; the Complaints stage definition describes Closed as customer-confirmed. Record that confirmation and confirm the policy for customers who do not reply before final configuration. Reopen on a customer "not resolved" reply or repeat issue within 14 days, linking the previous ticket. Capture root cause (installation, product fault, grid, customer use, other) and brand/batch. Closure may create an Upsell lead.
- **HR-04 — Scorecards.** Each measure has a role-specific target, weight, and 0–100 score; overall score is weighted. **Required bands:** green ≥80, amber ≥60 and <80, red <60. Show weekly/monthly trend and team/city comparison. Every score drills into its source records; score only work a person controlled. Visibility is limited to the employee, their manager, and Director.

## Acceptance requirements

- **Scenario 7:** A scorecard metric opens the underlying records used to calculate it.

**Module completion gate:** Answers link to the correct Person, stage, and staff member; poor or unresolved answers create the stated follow-up action.

## Client decisions still open

- **Decision 10:** For a Resolved ticket, is customer confirmation required before Closed, and what happens when the customer does not reply? The source's stage definition says Closed means customer-confirmed, while its closure and ticket-closed message rules leave the timing of confirmation unclear.

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
