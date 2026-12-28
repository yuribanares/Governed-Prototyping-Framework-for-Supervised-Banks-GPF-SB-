# The framework: GPF-SB version 0.3.1

> **Framework content v0.3.1. Under expert review. Not bank policy.** Version 1.0 will be locked after expert acceptance.

The Governed Prototyping Framework for Supervised Banks (GPF-SB) tells a product team which kind of prototype to build for an initiative, and which check applies to that prototype at each approval step from request to going live. It covers programs and projects that begin with a prototype. It is a proposal under evaluation, not the policy of any bank.

Everything on this page comes from `config/framework.json`, the single source of truth. A bank that forks the program may change it (see [HOW_TO_FORK.md](HOW_TO_FORK.md)).

## Terms used

| Term | What it means |
|---|---|
| Risk level | How risky an initiative is when live: 1 low, 2 medium, 3 high. It decides how cautious the prototype choice must be. |
| Risk tier | The tier that follows from the risk level (Tier 1, 2 or 3), with what each tier requires. |
| Prototype type | The kind of prototype: sketch (M1), clickable mock-up (M2), low-code or no-code build (M3), coded test version (M4), or system connection test (M5). |
| Main question | What the prototype mainly has to find out: value, usability, workflow, technical feasibility or integration. Together with the risk level, it decides the advised prototype type. |
| Advice table | A table that gives the advised prototype type for each main question and risk level. |
| Control point | A stated check at an approval step that a prototype, or anything taken from it, must pass. They are numbered CP0 to CP6. |
| Step record (evidence log) | A simple record kept at each approval step: date, decision, any send-back and why, risk level and prototype type. For example (made up): first approval (business intake), 24 March, go ahead, level 2, M3. |

## 1. Three design principles

| Principle | What it says | Based on |
|---|---|---|
| 1. Match the prototype to the risk | Choose the prototype type from the risk level and the main question, not from habit or from whichever tool is at hand. | Prototypes are filters that each answer certain questions (Lim, Stolterman and Tenenberg, 2008). |
| 2. State the check at every step | Every prototype type has a stated check at each approval step it passes, including what may and may not be reused in the real build. | Research on governing non-professional developers (Viljoen et al., 2024; Heuer, Kurtz and Böhmann, 2022; Kopper et al., 2018). |
| 3. Prove it with the bank's own records | Show results using dates and decisions recorded by the approval steps themselves, not reports from the team. | Research on measuring delivery with more than one indicator (Forsgren et al., 2021); research on fast, cheap experimentation (Thomke, 1998; Thomke and Bell, 2001). |

## 2. Risk level and tier

| What to look at | Level 1 (low) | Level 2 (medium) | Level 3 (high) |
|---|---|---|---|
| Who uses it | Bank staff only | Customers, information only | Customers, with transactions |
| Customer data | None | Only shown or read | Collected or changed |
| Money | Does not move money | Moves money: order taking only; the money is moved on a later date by a separate, existing process | Moves money itself, at once or on a schedule |
| Sharing data with outside parties | None | Only data that is not about any customer (for example, product rates or branch locations); no personal or sensitive personal information | Any customer data or other personal information, including customer-approved sharing under the central bank's Open Finance rules |
| Number of systems involved | One | Two or three | Four or more |

**Tier rule.** The risk level is the highest level reached on any of the criteria. The tier equals that level. Judge the initiative as it would run when live, not the prototype. The cut-off for each row is part of what the experts are asked to assess.

| Tier | When | What it requires |
|---|---|---|
| Tier 1 | All criteria at level 1, such as staff tools. | Only the product owner's recorded self-check. |
| Tier 2 | Highest level is 2, such as customer services that only show information. | The usual gate reviews. |
| Tier 3 | Any criterion at level 3, such as moving money itself or sharing customer data. | Committee review at the existing first approval (business intake), before the production build starts. |

## 3. Five prototype types

| Prototype type | What it is | Best for answering | Data it may use | Example (made up) |
|---|---|---|---|---|
| Sketch or wireframe (M1) | Drawings, slides or wireframes of screens. Nothing can be clicked. | Value: will people want it? | None | Hand-drawn screens of a savings goal feature |
| Clickable mock-up (M2) | Linked screens you can click through, but nothing works behind them. | Usability: can people use it? | Example data only | A clickable design of a new card-activation flow |
| Low-code or no-code build (M3) | A working version built with a low-code or no-code tool, where people build by dragging, dropping and setting options instead of writing much code. | Workflow: does the process fit? | Made-up or masked data only | A working leave-request form built in a no-code tool |
| Coded test version (M4) | A working version written in program code by developers to prove that something can be done (a proof of concept). | Technical feasibility: can our systems do it? | Made-up or masked data; real data only in a controlled setup at risk level 1 | A small coded test that checks a new interest calculation |
| System connection test (M5) | A test showing that our systems can connect to another system, usually through a test copy (sandbox) of that system's interface (application programming interface, API). | Integration: can systems connect? | Test-system data only | A test that pulls sample balances from a partner's test system |

## 4. Main questions

| Main question | What it asks | Example (made up) |
|---|---|---|
| Value | Will customers or staff want it or use it? | Would customers use a loan calculator on the website? |
| Usability | Can people find their way and finish the steps easily? | Can customers finish sign-up in the app without help? |
| Workflow | Does the flow of work fit how the bank actually operates? | Does the new dispute process fit how operations staff work? |
| Technical feasibility | Can our systems actually do it? | Can the core system process a new kind of transfer? |
| Integration | Can our systems connect with the other systems or partners involved? | Can we connect to a partner's consent and data service? |

## 5. Advice table

Find the row for the main question and the column for the risk level. The cell gives the advised prototype type; a second type after "or" is also allowed.

| Main question | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| Value | Sketch (M1), or Mock-up (M2) | Sketch (M1), or Mock-up (M2) | Sketch (M1), or Mock-up (M2) |
| Usability | Mock-up (M2), or Low-code (M3) | Mock-up (M2), or Low-code (M3) | Mock-up (M2) |
| Workflow | Low-code (M3) | Low-code (M3) (masked data only) | Mock-up (M2), or Low-code (M3) (made-up data on a separate setup) |
| Technical feasibility | Coded test (M4), or Low-code (M3) | Coded test (M4) | Coded test (M4) |
| Integration | Connection test (M5) | Connection test (M5) | Connection test (M5), or Coded test (M4) |

- A second type after 'or' is also allowed.
- 'Masked data' means real data with identifying details hidden; 'made-up data' means test data invented for the purpose.
- Why level 3 is stricter: at level 3, a working low-code build could be mistaken for a nearly finished product while handling exactly the money and data the central bank's rules protect, so simpler or isolated prototypes are advised.

The data rule recorded for each cell (shown in the app) is:

| Main question | Level | Data rule |
|---|---|---|
| Value | 1 | Sketch (M1): none. Mock-up (M2): example data only. |
| Value | 2 | Sketch (M1): none. Mock-up (M2): example data only. |
| Value | 3 | Sketch (M1): none. Mock-up (M2): example data only. |
| Usability | 1 | Mock-up (M2): example data only. Low-code (M3): made-up or masked data only. |
| Usability | 2 | Mock-up (M2): example data only. Low-code (M3): made-up or masked data only. |
| Usability | 3 | Mock-up (M2): example data only. |
| Workflow | 1 | Low-code (M3): made-up or masked data only. |
| Workflow | 2 | Low-code (M3): masked data only. |
| Workflow | 3 | Mock-up (M2): example data only. Low-code (M3): made-up data on a separate setup. |
| Technical feasibility | 1 | Coded test (M4): made-up or masked data; real data only in a controlled setup at risk level 1. Low-code (M3): made-up or masked data only. |
| Technical feasibility | 2 | Coded test (M4): made-up or masked data only (real data is allowed only at risk level 1). |
| Technical feasibility | 3 | Coded test (M4): made-up or masked data only (real data is allowed only at risk level 1). |
| Integration | 1 | Connection test (M5): test-system data only. |
| Integration | 2 | Connection test (M5): test-system data only. |
| Integration | 3 | Connection test (M5): test-system data only. Coded test (M4): made-up or masked data only (real data is allowed only at risk level 1). |

## 6. Control points

| Point | Approval step | Check | BSP area | Fields to record |
|---|---|---|---|---|
| CP0 | Prototype request | Set the risk level and main question; choose the prototype type with the advice table and note why. | Customer data protection (Data Privacy Act of 2012 (Republic Act No. 10173)) | Risk level and tier, with the criterion that set it; Main question; Chosen prototype type (advised, alternative, or other); Reason for the choice |
| CP1 | First approval (business intake) | State which prototype type was shown and what data it used; record the decision (go ahead, on hold or stop). | Customer data protection (Data Privacy Act of 2012 (Republic Act No. 10173)) | Decision at first approval; Prototype type shown; Data the prototype used |
| CP2 | Platform review | List the systems and parts the prototype touches; state what, if anything, will be reused. | Outsourcing to vendor and cloud platforms (BSP Circular No. 1137 (2022)) | Systems and parts the prototype touches (use generic descriptions); Any vendor or cloud platform involved (yes or no, and its role); What, if anything, will be reused |
| CP3 | Technology review | Decide whether any working prototype (low-code or coded) is thrown away, rebuilt or carried into the real build; carrying it forward triggers CP4 and CP5. | Development and change management (BSP Circular No. 808 (2013); Manual of Regulations for Banks (MORB) Section 148) | What happens to the working prototype |
| CP4 | Technical design review | Review any carried-forward low-code part as a real live part, not as a prototype. | Development and change management (BSP Circular No. 808 (2013); Manual of Regulations for Banks (MORB) Section 148) | Carried-forward low-code parts reviewed as live parts; Outcome of that review |
| CP5 | Systems, risk and controls review | Confirm that no test data, passwords or shortcuts from the prototype reached the release. | Audit and operational resilience (BSP Circular No. 1203 (2024)) | No test data from the prototype reached the release; No passwords or other secrets from the prototype reached the release; No shortcuts from the prototype reached the release |
| CP6 | Product approval (projects only) | Confirm the final product matches what the prototype showed the business. | Audit and operational resilience (BSP Circular No. 1203 (2024)) | The final product matches what the prototype showed the business; Differences, if any, and how they were approved |

The gates without a control point in the defaults are: Build, Test, Go-live.

### How the control points relate to BSP rules

- CP0 and CP1 record the risk tier, the prototype shown and the data used, which protects customer data (Data Privacy Act of 2012).
- CP2 names the systems and any vendor or cloud platform, which brings in outsourcing rules (BSP Circular No. 1137, 2022).
- CP3 and CP4 decide whether a prototype is discarded, rebuilt or carried forward, which applies change management (BSP Circular No. 808, 2013; Manual of Regulations for Banks, Section 148).
- CP5 and CP6 keep prototype data out of the release and confirm the product matches the prototype, which supports audit and resilience (BSP Circular No. 1203, 2024).
- Each point records what was disclosed about risk and compliance.
- This shows alignment with the expectations of the Bangko Sentral ng Pilipinas (BSP), the central bank. It is **not** proof of compliance. Each adopting bank must make its own review.

## 7. The step record

At each approval step with a control point, record these fields as well as the point's own fields. With the risk level and prototype type already in the record, they make up the evidence log, which lets a bank see from its own records whether the framework helps.

| Field | Type |
|---|---|
| Date of the decision | date |
| Decision (for example go ahead, on hold or stop) | text |
| Any send-back, and why | text |
| What was disclosed about risk and compliance | textarea |

## Sources

- Forsgren, N. et al. (2021) 'The SPACE of developer productivity', *Queue*, 19(1), pp. 20-48. https://doi.org/10.1145/3454122.3454124
- Heuer, M., Kurtz, C. and Böhmann, T. (2022) 'Towards a governance of low-code development platforms using the example of Microsoft PowerPlatform in a multinational company', in *Proceedings of the 55th Hawaii International Conference on System Sciences*. https://hdl.handle.net/10125/80171
- Kopper, A. et al. (2018) 'Shadow IT and business-managed IT: a conceptual framework and empirical illustration', *International Journal of IT/Business Alignment and Governance*, 9(2), pp. 53-71. https://doi.org/10.4018/IJITBAG.2018070104
- Lim, Y.-K., Stolterman, E. and Tenenberg, J. (2008) 'The anatomy of prototypes: prototypes as filters, prototypes as manifestations of design ideas', *ACM Transactions on Computer-Human Interaction*, 15(2), pp. 1-27. https://doi.org/10.1145/1375761.1375762
- Thomke, S.H. (1998) 'Managing experimentation in the design of new products', *Management Science*, 44(6), pp. 743-762. https://doi.org/10.1287/mnsc.44.6.743
- Thomke, S.H. and Bell, D.E. (2001) 'Sequential testing in product development', *Management Science*, 47(2), pp. 308-323. https://doi.org/10.1287/mnsc.47.2.308.9838
- Viljoen, A. et al. (2024) 'Governing citizen development to address low-code platform challenges', *MIS Quarterly Executive*, 23(3), article 6. https://aisel.aisnet.org/misqe/vol23/iss3/6/
- Bangko Sentral ng Pilipinas (2013) *Guidelines on information technology risk management for all banks and other BSP supervised institutions* (Circular No. 808). http://www.bsp.gov.ph/downloads/regulations/attachments/2013/c808.pdf
- Bangko Sentral ng Pilipinas (2022) *Amendments to regulations on outsourcing and IT risk management* (Circular No. 1137). https://www.bsp.gov.ph/Regulations/Issuances/2022/1137(corrected%20copy).pdf
- Bangko Sentral ng Pilipinas (2024) *Guidelines on operational resilience* (Circular No. 1203). https://www.bsp.gov.ph/Regulations/Issuances/2024/1203.pdf
- Republic of the Philippines (2012) *Republic Act No. 10173: Data Privacy Act of 2012*. https://privacy.gov.ph/data-privacy-act/
