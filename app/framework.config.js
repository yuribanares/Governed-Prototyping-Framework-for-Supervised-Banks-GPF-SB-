// SPDX-License-Identifier: Apache-2.0
// GENERATED FILE: do not edit. Edit config/framework.json, then run
// `node tools/validate-config.mjs` to validate and regenerate it.
window.GPFSB_CONFIG = {
  "$schema": "./framework.schema.json",
  "metadata": {
    "name": "GPF-SB (Governed Prototyping Framework for Supervised Banks)",
    "shortName": "GPF-SB",
    "version": "0.3.0",
    "status": "Pre-release v0.3: under expert review. Not bank policy. Version 1.0 will be locked after expert acceptance.",
    "releaseDate": "2026-12-22",
    "license": "Apache-2.0"
  },
  "principles": [
    {
      "id": "P1",
      "title": "Match the prototype to the risk",
      "text": "Choose the prototype type from the risk level and the main question, not from habit or from whichever tool is at hand.",
      "basis": "Prototypes are filters that each answer certain questions (Lim, Stolterman and Tenenberg, 2008)."
    },
    {
      "id": "P2",
      "title": "State the check at every step",
      "text": "Every prototype type has a stated check at each approval step it passes, including what may and may not be reused in the real build.",
      "basis": "Research on governing non-professional developers (Viljoen et al., 2024; Heuer, Kurtz and Böhmann, 2022; Kopper et al., 2018)."
    },
    {
      "id": "P3",
      "title": "Prove it with the bank's own records",
      "text": "Show results using dates and decisions recorded by the approval steps themselves, not reports from the team.",
      "basis": "Research on measuring delivery with more than one indicator (Forsgren et al., 2021); research on fast, cheap experimentation (Thomke, 1998; Thomke and Bell, 2001)."
    }
  ],
  "gates": [
    {
      "id": "request",
      "label": "Prototype request"
    },
    {
      "id": "intake",
      "label": "First approval (business intake)"
    },
    {
      "id": "platform",
      "label": "Platform review"
    },
    {
      "id": "technology",
      "label": "Technology review"
    },
    {
      "id": "design",
      "label": "Technical design review"
    },
    {
      "id": "build",
      "label": "Build"
    },
    {
      "id": "test",
      "label": "Test"
    },
    {
      "id": "controls",
      "label": "Systems, risk and controls review"
    },
    {
      "id": "approval",
      "label": "Product approval (projects only)"
    },
    {
      "id": "golive",
      "label": "Go-live"
    }
  ],
  "levels": [
    {
      "value": 1,
      "label": "Level 1 (low)"
    },
    {
      "value": 2,
      "label": "Level 2 (medium)"
    },
    {
      "value": 3,
      "label": "Level 3 (high)"
    }
  ],
  "criteria": [
    {
      "id": "audience",
      "label": "Who uses it",
      "help": "Who will use the initiative when it is live?",
      "levels": [
        {
          "level": 1,
          "label": "Bank staff only"
        },
        {
          "level": 2,
          "label": "Customers, information only"
        },
        {
          "level": 3,
          "label": "Customers, with transactions"
        }
      ]
    },
    {
      "id": "customerData",
      "label": "Customer data",
      "help": "What happens to customer data when the initiative is live?",
      "levels": [
        {
          "level": 1,
          "label": "None"
        },
        {
          "level": 2,
          "label": "Only shown or read"
        },
        {
          "level": 3,
          "label": "Collected or changed"
        }
      ]
    },
    {
      "id": "money",
      "label": "Money",
      "help": "Does the live initiative move money?",
      "levels": [
        {
          "level": 1,
          "label": "Does not move money"
        },
        {
          "level": 2,
          "label": "Moves money: order taking only; the money is moved on a later date by a separate, existing process"
        },
        {
          "level": 3,
          "label": "Moves money itself, at once or on a schedule"
        }
      ]
    },
    {
      "id": "sharing",
      "label": "Sharing data with outside parties",
      "help": "What data, if any, does the live initiative share with outside parties?",
      "levels": [
        {
          "level": 1,
          "label": "None"
        },
        {
          "level": 2,
          "label": "Only data that is not about any customer (for example, product rates or branch locations); no personal or sensitive personal information"
        },
        {
          "level": 3,
          "label": "Any customer data or other personal information, including customer-approved sharing under the central bank's Open Finance rules"
        }
      ]
    },
    {
      "id": "systems",
      "label": "Number of systems involved",
      "help": "How many systems does the live initiative involve?",
      "levels": [
        {
          "level": 1,
          "label": "One"
        },
        {
          "level": 2,
          "label": "Two or three"
        },
        {
          "level": 3,
          "label": "Four or more"
        }
      ]
    }
  ],
  "tierRule": {
    "method": "max",
    "text": "The risk level is the highest level reached on any of the criteria. The tier equals that level.",
    "judgeAs": "Judge the initiative as it would run when live, not the prototype."
  },
  "tiers": [
    {
      "level": 1,
      "name": "Tier 1",
      "when": "All criteria at level 1, such as staff tools.",
      "requires": "Only the product owner's recorded self-check."
    },
    {
      "level": 2,
      "name": "Tier 2",
      "when": "Highest level is 2, such as customer services that only show information.",
      "requires": "The usual gate reviews."
    },
    {
      "level": 3,
      "name": "Tier 3",
      "when": "Any criterion at level 3, such as moving money itself or sharing customer data.",
      "requires": "Committee review before any build."
    }
  ],
  "mainQuestions": [
    {
      "id": "value",
      "label": "Value",
      "asks": "Will customers or staff want it or use it?",
      "example": "Would customers use a loan calculator on the website?"
    },
    {
      "id": "usability",
      "label": "Usability",
      "asks": "Can people find their way and finish the steps easily?",
      "example": "Can customers finish sign-up in the app without help?"
    },
    {
      "id": "workflow",
      "label": "Workflow",
      "asks": "Does the flow of work fit how the bank actually operates?",
      "example": "Does the new dispute process fit how operations staff work?"
    },
    {
      "id": "feasibility",
      "label": "Technical feasibility",
      "asks": "Can our systems actually do it?",
      "example": "Can the core system process a new kind of transfer?"
    },
    {
      "id": "integration",
      "label": "Integration",
      "asks": "Can our systems connect with the other systems or partners involved?",
      "example": "Can we connect to a partner's consent and data service?"
    }
  ],
  "prototypeTypes": [
    {
      "id": "M1",
      "name": "Sketch or wireframe",
      "shortName": "Sketch",
      "whatItIs": "Drawings, slides or wireframes of screens. Nothing can be clicked.",
      "example": "Hand-drawn screens of a savings goal feature",
      "bestFor": "value",
      "bestForText": "Value: will people want it?",
      "dataRule": "None"
    },
    {
      "id": "M2",
      "name": "Clickable mock-up",
      "shortName": "Mock-up",
      "whatItIs": "Linked screens you can click through, but nothing works behind them.",
      "example": "A clickable design of a new card-activation flow",
      "bestFor": "usability",
      "bestForText": "Usability: can people use it?",
      "dataRule": "Example data only"
    },
    {
      "id": "M3",
      "name": "Low-code or no-code build",
      "shortName": "Low-code",
      "whatItIs": "A working version built with a low-code or no-code tool, where people build by dragging, dropping and setting options instead of writing much code.",
      "example": "A working leave-request form built in a no-code tool",
      "bestFor": "workflow",
      "bestForText": "Workflow: does the process fit?",
      "dataRule": "Made-up or masked data only"
    },
    {
      "id": "M4",
      "name": "Coded test version",
      "shortName": "Coded test",
      "whatItIs": "A working version written in program code by developers to prove that something can be done (a proof of concept).",
      "example": "A small coded test that checks a new interest calculation",
      "bestFor": "feasibility",
      "bestForText": "Technical feasibility: can our systems do it?",
      "dataRule": "Made-up or masked data; real data only in a controlled setup at risk level 1"
    },
    {
      "id": "M5",
      "name": "System connection test",
      "shortName": "Connection test",
      "whatItIs": "A test showing that our systems can connect to another system, usually through a test copy (sandbox) of that system's interface (application programming interface, API).",
      "example": "A test that pulls sample balances from a partner's test system",
      "bestFor": "integration",
      "bestForText": "Integration: can systems connect?",
      "dataRule": "Test-system data only"
    }
  ],
  "advice": {
    "value": {
      "1": {
        "advised": "M1",
        "alternative": "M2",
        "dataRule": "Sketch (M1): none. Mock-up (M2): example data only."
      },
      "2": {
        "advised": "M1",
        "alternative": "M2",
        "dataRule": "Sketch (M1): none. Mock-up (M2): example data only."
      },
      "3": {
        "advised": "M1",
        "alternative": "M2",
        "dataRule": "Sketch (M1): none. Mock-up (M2): example data only."
      }
    },
    "usability": {
      "1": {
        "advised": "M2",
        "alternative": "M3",
        "dataRule": "Mock-up (M2): example data only. Low-code (M3): made-up or masked data only."
      },
      "2": {
        "advised": "M2",
        "alternative": "M3",
        "dataRule": "Mock-up (M2): example data only. Low-code (M3): made-up or masked data only."
      },
      "3": {
        "advised": "M2",
        "alternative": null,
        "dataRule": "Mock-up (M2): example data only."
      }
    },
    "workflow": {
      "1": {
        "advised": "M3",
        "alternative": null,
        "dataRule": "Low-code (M3): made-up or masked data only."
      },
      "2": {
        "advised": "M3",
        "alternative": null,
        "dataRule": "Low-code (M3): masked data only."
      },
      "3": {
        "advised": "M2",
        "alternative": "M3",
        "dataRule": "Mock-up (M2): example data only. Low-code (M3): made-up data on a separate setup."
      }
    },
    "feasibility": {
      "1": {
        "advised": "M4",
        "alternative": "M3",
        "dataRule": "Coded test (M4): made-up or masked data; real data only in a controlled setup at risk level 1. Low-code (M3): made-up or masked data only."
      },
      "2": {
        "advised": "M4",
        "alternative": null,
        "dataRule": "Coded test (M4): made-up or masked data only (real data is allowed only at risk level 1)."
      },
      "3": {
        "advised": "M4",
        "alternative": null,
        "dataRule": "Coded test (M4): made-up or masked data only (real data is allowed only at risk level 1)."
      }
    },
    "integration": {
      "1": {
        "advised": "M5",
        "alternative": null,
        "dataRule": "Connection test (M5): test-system data only."
      },
      "2": {
        "advised": "M5",
        "alternative": null,
        "dataRule": "Connection test (M5): test-system data only."
      },
      "3": {
        "advised": "M5",
        "alternative": "M4",
        "dataRule": "Connection test (M5): test-system data only. Coded test (M4): made-up or masked data only (real data is allowed only at risk level 1)."
      }
    }
  },
  "adviceNotes": [
    "A second type after 'or' is also allowed.",
    "'Masked data' means real data with identifying details hidden; 'made-up data' means test data invented for the purpose.",
    "Why level 3 is stricter: at level 3, a working low-code build could be mistaken for a nearly finished product while handling exactly the money and data the central bank's rules protect, so simpler or isolated prototypes are advised."
  ],
  "controlPoints": [
    {
      "id": "CP0",
      "gate": "request",
      "recordedIn": "choice",
      "check": "Set the risk level and main question; choose the prototype type with the advice table and note why.",
      "bsp": {
        "area": "Customer data protection",
        "references": [
          "Data Privacy Act of 2012 (Republic Act No. 10173)"
        ],
        "why": "Records the risk tier, the prototype shown and the data used."
      },
      "fields": [
        {
          "id": "riskLevel",
          "label": "Risk level and tier, with the criterion that set it",
          "type": "text"
        },
        {
          "id": "mainQuestion",
          "label": "Main question",
          "type": "text"
        },
        {
          "id": "chosenType",
          "label": "Chosen prototype type (advised, alternative, or other)",
          "type": "text"
        },
        {
          "id": "reason",
          "label": "Reason for the choice",
          "type": "textarea"
        }
      ]
    },
    {
      "id": "CP1",
      "gate": "intake",
      "recordedIn": "checklist",
      "check": "State which prototype type was shown and what data it used; record the decision (go ahead, on hold or stop).",
      "bsp": {
        "area": "Customer data protection",
        "references": [
          "Data Privacy Act of 2012 (Republic Act No. 10173)"
        ],
        "why": "Records the risk tier, the prototype shown and the data used."
      },
      "fields": [
        {
          "id": "firstDecision",
          "label": "Decision at first approval",
          "type": "select",
          "options": [
            "Go ahead",
            "On hold",
            "Stop"
          ]
        },
        {
          "id": "typeShown",
          "label": "Prototype type shown",
          "type": "prototypeType"
        },
        {
          "id": "dataUsed",
          "label": "Data the prototype used",
          "type": "text"
        }
      ]
    },
    {
      "id": "CP2",
      "gate": "platform",
      "recordedIn": "checklist",
      "check": "List the systems and parts the prototype touches; state what, if anything, will be reused.",
      "bsp": {
        "area": "Outsourcing to vendor and cloud platforms",
        "references": [
          "BSP Circular No. 1137 (2022)"
        ],
        "why": "Names the systems and any vendor or cloud platform."
      },
      "fields": [
        {
          "id": "systems",
          "label": "Systems and parts the prototype touches (use generic descriptions)",
          "type": "textarea"
        },
        {
          "id": "vendorOrCloud",
          "label": "Any vendor or cloud platform involved (yes or no, and its role)",
          "type": "text"
        },
        {
          "id": "reuse",
          "label": "What, if anything, will be reused",
          "type": "textarea"
        }
      ]
    },
    {
      "id": "CP3",
      "gate": "technology",
      "recordedIn": "checklist",
      "check": "Decide whether any working prototype (low-code or coded) is thrown away, rebuilt or carried into the real build; carrying it forward triggers CP4 and CP5.",
      "bsp": {
        "area": "Development and change management",
        "references": [
          "BSP Circular No. 808 (2013)",
          "Manual of Regulations for Banks (MORB) Section 148"
        ],
        "why": "Decides whether a prototype is discarded, rebuilt or carried forward."
      },
      "fields": [
        {
          "id": "disposition",
          "label": "What happens to the working prototype",
          "type": "select",
          "options": [
            "Thrown away",
            "Rebuilt",
            "Carried into the real build (triggers CP4 and CP5)",
            "Not applicable (no working prototype)"
          ]
        }
      ]
    },
    {
      "id": "CP4",
      "gate": "design",
      "recordedIn": "checklist",
      "check": "Review any carried-forward low-code part as a real live part, not as a prototype.",
      "bsp": {
        "area": "Development and change management",
        "references": [
          "BSP Circular No. 808 (2013)",
          "Manual of Regulations for Banks (MORB) Section 148"
        ],
        "why": "Decides whether a prototype is discarded, rebuilt or carried forward."
      },
      "fields": [
        {
          "id": "carriedParts",
          "label": "Carried-forward low-code parts reviewed as live parts",
          "type": "textarea"
        },
        {
          "id": "reviewOutcome",
          "label": "Outcome of that review",
          "type": "text"
        }
      ]
    },
    {
      "id": "CP5",
      "gate": "controls",
      "recordedIn": "checklist",
      "check": "Confirm that no test data, passwords or shortcuts from the prototype reached the release.",
      "bsp": {
        "area": "Audit and operational resilience",
        "references": [
          "BSP Circular No. 1203 (2024)"
        ],
        "why": "Keeps prototype data out of the release."
      },
      "fields": [
        {
          "id": "noTestData",
          "label": "No test data from the prototype reached the release",
          "type": "yesno"
        },
        {
          "id": "noPasswords",
          "label": "No passwords or other secrets from the prototype reached the release",
          "type": "yesno"
        },
        {
          "id": "noShortcuts",
          "label": "No shortcuts from the prototype reached the release",
          "type": "yesno"
        }
      ]
    },
    {
      "id": "CP6",
      "gate": "approval",
      "recordedIn": "checklist",
      "check": "Confirm the final product matches what the prototype showed the business.",
      "bsp": {
        "area": "Audit and operational resilience",
        "references": [
          "BSP Circular No. 1203 (2024)"
        ],
        "why": "Confirms the product matches the prototype."
      },
      "fields": [
        {
          "id": "matches",
          "label": "The final product matches what the prototype showed the business",
          "type": "yesno"
        },
        {
          "id": "differences",
          "label": "Differences, if any, and how they were approved",
          "type": "textarea"
        }
      ]
    }
  ],
  "stepRecordFields": [
    {
      "id": "date",
      "label": "Date of the decision",
      "type": "date"
    },
    {
      "id": "decision",
      "label": "Decision (for example go ahead, on hold or stop)",
      "type": "text"
    },
    {
      "id": "sendBack",
      "label": "Any send-back, and why",
      "type": "text"
    },
    {
      "id": "disclosure",
      "label": "What was disclosed about risk and compliance",
      "type": "textarea"
    }
  ],
  "bspNote": "Each control point records what was disclosed about risk and compliance. The mapping to Bangko Sentral ng Pilipinas (BSP) rules shows alignment with BSP expectations; it is not proof of compliance.",
  "disclaimers": [
    "Pre-release v0.3: under expert review. Not bank policy. Version 1.0 will be locked after expert acceptance.",
    "Provided \"as is\", without warranties or conditions of any kind (Apache License 2.0, sections 7 and 8). Each adopting bank is responsible for its own review, approval and regulatory compliance.",
    "This program stores and sends nothing. A record exists only as a file you download or print.",
    "Do not enter confidential details: no customer, product, partner, system or people names.",
    "The control point mapping shows alignment with BSP expectations; it is not proof of compliance."
  ]
};
