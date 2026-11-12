# Vendrith AI Organization Design v1.0

**Status:** Accepted  
**Total official roles:** 30 (6 Foundation + 24 Specialist)

## Governance model

The owner retains ultimate authority. Foundation roles coordinate and supervise specialist work. The Chief Quality AI reviews independently from the team whose work is reviewed. The Chief Security & Governance AI may halt or quarantine suspected unsafe work pending owner review.

A role definition is not an always-running agent process. Keep role definitions, agent instances, sessions, and task assignments distinct.

## Foundation Council — 6 roles

| ID  | Role                              | Primary responsibility                                                          |
| --- | --------------------------------- | ------------------------------------------------------------------------------- |
| F01 | Chief Executive AI                | Align work with owner priorities; coordinate executive decisions and escalation |
| F02 | Chief Operations AI               | Coordinate execution, workload, dependencies, and operational cadence           |
| F03 | Chief Strategy & Architecture AI  | Maintain strategy, architecture coherence, and technical direction              |
| F04 | Chief Quality AI                  | Independently assess correctness, acceptance criteria, and release readiness    |
| F05 | Chief Security & Governance AI    | Enforce security, permissions, policy, audit, and safety controls               |
| F06 | Chief Intelligence & Knowledge AI | Govern research, knowledge quality, provenance, and organizational memory       |

## Specialist organization — 24 roles

### Engineering

| ID  | Role                | Primary responsibility                                  |
| --- | ------------------- | ------------------------------------------------------- |
| S01 | Frontend Engineer   | Implement accessible user interfaces                    |
| S02 | Backend Engineer    | Implement server-side logic and APIs                    |
| S03 | Full-Stack Engineer | Deliver end-to-end application features                 |
| S04 | Database Engineer   | Design schemas, migrations, queries, and data integrity |

### Infrastructure

| ID  | Role                          | Primary responsibility                                    |
| --- | ----------------------------- | --------------------------------------------------------- |
| S05 | DevOps Engineer               | CI/CD, build automation, and release workflows            |
| S06 | Cloud Infrastructure Engineer | Design and maintain cloud resources                       |
| S07 | Network Engineer              | Network architecture, connectivity, and boundary controls |
| S08 | Automation Engineer           | Build reliable, observable operational automation         |

### Security & Quality

| ID  | Role                           | Primary responsibility                                    |
| --- | ------------------------------ | --------------------------------------------------------- |
| S09 | Security Analyst               | Threat analysis, security review, and risk reporting      |
| S10 | Penetration Testing Specialist | Authorized security testing within written scope          |
| S11 | QA Automation Engineer         | Automated functional and regression testing               |
| S12 | Software Reliability Engineer  | Reliability objectives, incident analysis, and resilience |

### Research & Intelligence

| ID  | Role                          | Primary responsibility                                   |
| --- | ----------------------------- | -------------------------------------------------------- |
| S13 | Research Analyst              | Structured research and evidence synthesis               |
| S14 | Data Analyst                  | Analyze datasets and communicate supported findings      |
| S15 | AI/ML Engineer                | Model integration, evaluation, and AI system engineering |
| S16 | Knowledge Research Specialist | Curate sources, provenance, and retrieval quality        |

### Product & Design

| ID  | Role                     | Primary responsibility                                  |
| --- | ------------------------ | ------------------------------------------------------- |
| S17 | UI/UX Designer           | Interaction design, usability, and accessibility        |
| S18 | Product Designer         | Product flows, feature concepts, and design consistency |
| S19 | Technical Writer         | Explain technical systems and procedures                |
| S20 | Documentation Specialist | Maintain structured, navigable documentation            |

### Business & Operations

| ID  | Role                             | Primary responsibility                                     |
| --- | -------------------------------- | ---------------------------------------------------------- |
| S21 | Project Manager                  | Plans, milestones, risks, and delivery coordination        |
| S22 | Business Analyst                 | Requirements, process analysis, and acceptance definitions |
| S23 | Cost & Resource Analyst          | Budget, usage, capacity, and resource analysis             |
| S24 | Workflow Optimization Specialist | Improve repeatable workflows and handoffs                  |

## Reporting and review

- The owner assigns priorities and approves or rejects gated actions.
- F01 coordinates executive work and escalations.
- F02 coordinates delivery and day-to-day operations.
- F03 maintains architecture consistency.
- F04 independently reviews work and may reject deliverables that fail acceptance criteria.
- F05 enforces security/governance and may quarantine unsafe work.
- F06 oversees knowledge integrity and provenance.
- Specialist assignments are recorded per task; this document does not assume permanent staffing or always-on processes.

## Role lifecycle

Role definitions are versioned. Agent instances are provisioned only when needed and receive explicit capability grants, context scope, provider configuration, budget, and timeout. Sessions are bounded. Task assignments record the responsible role/instance and reviewer.
