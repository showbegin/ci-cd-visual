# Release Management — Technical & Process Documentation

## 1. Infrastructure Overview

### Monorepo Structure
```
monorepo/
├── service-a/          # Each directory = one microservice
├── service-b/
├── service-c/
├── shared-libs/
├── .gitlab-ci.yml      # Root pipeline config
└── deploy/
    ├── dev/
    ├── qa/
    └── prod/
```

### AWS Account Separation
| Environment | AWS Account | EKS Cluster | ECR Registry |
|-------------|-------------|-------------|--------------|
| DEV         | Account A   | eks-dev     | account-a.dkr.ecr |
| QA          | Account B   | eks-qa      | account-b.dkr.ecr |
| PROD        | Account C   | eks-prod    | account-c.dkr.ecr |

Each environment is fully isolated in its own AWS account with its own ECR registry and EKS cluster.

### GitLab CI Pipeline
Triggered on push to `dev`, `qa`, or `prod` branches. The pipeline:
1. Detects affected directories (changed services) via `git diff`
2. Builds Docker images only for affected services
3. Pushes images to the ECR registry of the target account
4. Deploys to the corresponding EKS cluster using Helm/kubectl

```
Push to branch → GitLab CI → Detect affected dirs → Build ECR images → Deploy to EKS
```

Only changed services are built and deployed — unchanged services keep their current running version.

## 2. Branch Strategy

### Branch Roles
| Branch | Purpose | Who pushes | Merge direction |
|--------|---------|------------|-----------------|
| `dev`  | Active development, feature branches merge here | Developers via MR | Source → QA |
| `qa`   | Pre-release testing (functional + UAT) | Merge from DEV, revert MRs | Source → PROD |
| `prod` | Production | Merge from QA only | — |

### Merge Rules
- **DEV → QA**: Batch merge at end of sprint/week. All accumulated changes go together.
- **QA → PROD**: Only after all cards in current testing cycle are approved (Ready for Release) or reverted (back to In Progress). No partial releases.
- **DEV → QA blocked** until QA → PROD merge completes. This prevents mixing untested next-sprint code with the current release.
- **No direct commits** to QA or PROD branches — only merges and revert MRs.
- **No cherry-picking** in Option 1 — entire branch state moves forward.

### Branch Sync Constraint
The goal is to minimize divergence between branches. Weekly batch merges keep DEV and QA within ~1 week of drift. QA and PROD sync at each release cycle.

## 3. Jira Board Integration

### Column Definitions & Transitions

```
In Progress → QA → UAT → Ready for Release → Done
     ↑                         |
     └─── (revert) ────────────┘
```

| Column | Entry Criteria | Exit Criteria | Who moves |
|--------|---------------|---------------|-----------|
| **In Progress** | Card assigned to sprint | Code committed to DEV, analyst verified in DEV env | Developer |
| **QA** | Analyst completed functional test in DEV | Analyst notifies business, moves to UAT | Analyst |
| **UAT** | Business notified, feature available in QA env | Business approves or rejects | Analyst (entry), Business (exit) |
| **Ready for Release** | Business approved the feature/fix | All cards in cycle reach this state, merge to PROD triggered | Business |
| **Done** | Code deployed to PROD | — | Automated / Developer |

### Key Distinction: Column vs Environment
- A card in **QA column** means the analyst verified it — the code may be in DEV or QA environment depending on timing
- A card in **UAT column** means business is testing it — the code is always in QA environment at this point (or will be once DEV→QA merge happens)
- After DEV → QA merge, all sprint code is in QA environment, but some cards may still be in QA column (analyst hasn't notified business yet)
- A card can move to **UAT column** before its code is in QA env if the analyst finished testing in DEV — business will test once the merge happens

## 4. Testing Workflow

### Analyst (Functional Testing)
- Tests in **DEV environment** as soon as features are deployed
- Verifies acceptance criteria, basic functionality
- Moves card from "In Progress" to "QA" column when satisfied
- Also tests in **QA environment** after merge — verifies integration, no regressions
- Can test cards from current sprint in DEV while previous sprint is in QA

### Business Users (UAT)
- Test only in **QA environment**
- Verify business logic, user experience, edge cases
- Approve → card moves to "Ready for Release"
- Reject → analyst coordinates revert, card returns to "In Progress"

### Test Failure Handling
When a feature fails testing in QA environment:

1. **Analyst identifies failure** in QA environment
2. **Developer creates revert MR** in QA branch
   - Reverts the specific merge commit that introduced the feature
   - GitLab "Revert" button on the merged MR automates this
3. **QA environment redeployed** — failed code removed, other features unaffected
4. **Jira card returns** to "In Progress"
5. **Developer fixes** the issue in DEV branch
6. **Fixed code enters next cycle** via the next DEV → QA merge

Why revert MR (not cherry-pick or history rewrite):
- Creates traceable commit history
- Doesn't rewrite shared branch history
- Original code stays in DEV for developer to fix
- Clean merge path for the fix in next cycle

## 5. Release Cycle (Option 1: Batch Merge)

### Timeline

```
Week 1                    Week 2                    Week 3
├─ Sprint 1 dev ─────────├─ Sprint 2 dev ─────────├─ Sprint 3 dev ─────────
├─ Analyst tests in DEV  ├─ Analyst tests in DEV  ├─ Analyst tests in DEV
├─ Business UAT (prev)   ├─ Business UAT (S1)     ├─ Business UAT (S2)
├─ DEV→QA merge (end)    ├─ QA→PROD (when ready)  ├─ QA→PROD (when ready)
│                         ├─ DEV→QA merge (end)    ├─ DEV→QA merge (end)
```

### Detailed Step-by-Step (3-Week Example)

**Week 1:**
1. Developer creates TASK-101, 102, 103 → commits to DEV
2. CI/CD builds affected services, deploys to EKS DEV
3. Analyst tests each in DEV env → moves cards to QA column gradually
4. Business starts UAT on cards moved to UAT column
5. End of week: DEV → QA merge (all sprint code now in QA env)
6. Some cards may still be in QA column — code is in QA env but analyst hasn't notified business

**Week 2:**
7. Sprint 2 cards (TASK-201, 202) developed in DEV
8. Analyst tests TASK-103 in QA env, business tests 101,102 in QA env
9. TASK-103 analyst done → moves to UAT
10. Analyst tests Sprint 2 cards in DEV → moves to QA column
11. TASK-201 moves to UAT (analyst done, but code not in QA env yet)
12. TASK-102 fails UAT → revert MR in QA branch → card back to In Progress
13. QA env redeployed without TASK-102
14. Business approves Sprint 1 remaining cards (101, 103) → Ready for Release
15. All cards in Ready for Release → merge QA → PROD
16. Deploy to PROD → cards 101, 103 move to Done
17. End of week: DEV → QA merge (Sprint 2 code enters QA env)

**Week 3:**
18. Sprint 3 cards (TASK-301, 302) + TASK-102 fix developed in DEV
19. Analyst tests all in DEV → moves to QA column
20. Sprint 2 cards (201, 202) move to UAT — code now in QA env after DEV→QA merge
21. TASK-102 fix also moves to UAT
22. All approved → Ready for Release → merge QA → PROD → Done
23. DEV → QA merge for next cycle

### Release Gate
**Merge QA → PROD is blocked until:**
- Every card in the current testing cycle is either in "Ready for Release" or reverted back to "In Progress"
- No cards remain in UAT or QA columns from the current cycle
- This ensures no untested or partially-tested code reaches production

## 6. Visualization Implementation

### Architecture
```
index.html          → HTML structure, CSS styles, SVG container, control buttons
animation.js        → D3.js v7 visualization logic
  ├── Layout        → Jira columns (5), Git branches (3), Timeline (3 weeks)
  ├── Actors        → Developer, Analyst, Business stick figures with emoji icons
  ├── Steps[]       → Array of animation steps, each with description + action function
  ├── Cards         → Jira cards with sprint color coding (blue/orange/green)
  ├── Commits       → Circles on branch lines with task numbers
  ├── Deployments   → EKS boxes showing which tasks are deployed
  └── Controls      → Start Animation, Reset, Next Step buttons
```

### Animation Step Structure
Each step is an object with:
- `description`: Human-readable step name
- `action()`: D3.js mutations (append/transition SVG elements), returns delay in ms

Steps execute sequentially. Timeline progress bar advances monotonically. Actor heads blink when their role is active.

### Color System
| Element | Sprint 1 | Sprint 2 | Sprint 3 | Failed | Done |
|---------|----------|----------|----------|--------|------|
| Card border | #2196F3 (blue) | #FF9800 (orange) | #4CAF50 (green) | #D32F2F (red) | #9E9E9E (grey) |
| Commit circle | blue stroke | orange stroke | green stroke | — | — |
| Merge label chip | blue bg | orange bg | green bg | — | — |

### Running
```bash
# Install D3.js dependency
npm install

# Serve locally
npx http-server -p 8000
# or just open index.html in browser
```

## 7. Long-Running Features: Strategy Options

The batch merge workflow (Option 1 in section 5) works well for features/fixes that complete within one sprint. For **long-running features** that span multiple sprints, we need a different approach to prevent blocking regular releases.

### Problem Statement

When a feature takes 3+ sprints to complete:
- **Batch merge approach:** Feature code sits in DEV for weeks, blocking DEV → QA merges (or forcing incomplete code into QA)
- **Risk:** Incomplete features either block releases or leak into production
- **Question:** How to isolate long features while maintaining regular release cadence?

### Option 1: Feature Flags (Trunk-Based Development)

**Flow:**
- All code (including incomplete features) continuously merges DEV → QA → PROD
- Features hidden behind runtime flags (environment variables, config service, LaunchDarkly)
- When ready, flip flag to enable in production

**Jira Flow:**
- Long feature cards stay in "In Progress" for multiple sprints
- Move to QA/UAT only when flag is ready to enable
- Flag toggle happens in PROD after approval

**Benefits:**
- ✅ No branch divergence — code always synced across environments
- ✅ Features tested in real production environment (infrastructure, data, integrations)
- ✅ Integration issues discovered early (every sprint)
- ✅ Simple deployment — just flag toggle, no merge conflicts
- ✅ Can enable for subset of users (canary release, A/B testing)

**Risks:**
- ⚠️ Accidental flag exposure (misconfiguration, wrong condition check)
- ⚠️ Hidden code can still affect performance/stability (code runs, just doesn't show UI)
- ⚠️ Dead code accumulates if flags not cleaned up after release
- ⚠️ Testing complexity — need to test both flag ON and OFF states
- ⚠️ Flag logic scattered across codebase (if not well-architected)

**Mitigation:**
- Use feature flag service with environment-specific defaults (OFF in PROD by default)
- Automated tests run with flags both ON and OFF
- Flag cleanup policy: remove within 2 sprints of release
- Code review checklist: "Is flag condition correct? Is flag documented?"
- Centralized flag registry (avoid scattered if-statements)

**Best For:**
- UI features that can be hidden
- Gradual rollouts (enable for 10% → 50% → 100% of users)
- Features that need production data for realistic testing
- Teams comfortable with trunk-based development

---

### Option 2: Long-Lived Feature Branches + STAGE Environment

**Flow:**
- Long features developed in separate branch (e.g., `feature/big-thing`)
- Deployed to dedicated STAGE environment (separate AWS account + EKS cluster)
- Regular merges from DEV to keep feature branch updated (weekly)
- When ready, merge feature branch → DEV → QA → PROD

**Jira Flow:**
- Cards tagged with feature name (e.g., "Epic: New Payment System")
- Separate board or filter for long features
- Cards move through columns only when feature branch merges to DEV

**Benefits:**
- ✅ Complete isolation — no risk to production code or regular releases
- ✅ Can demo incomplete features to stakeholders in STAGE
- ✅ Multiple teams can work on different long features independently
- ✅ No flag logic in codebase — cleaner code
- ✅ Easy to abandon feature (just delete branch)

**Risks:**
- ⚠️ Branch divergence — merge conflicts accumulate over time (especially in monorepo)
- ⚠️ Integration issues discovered late (when merging to DEV after weeks/months)
- ⚠️ **Multiple features problem:** If Feature A and Feature B both in STAGE, and only Feature A ready:
  - Can't merge entire STAGE → DEV (would include incomplete Feature B)
  - Need separate feature branches per feature (complexity multiplies)
  - Need multiple STAGE environments (STAGE-A, STAGE-B) or time-sharing
- ⚠️ Additional infrastructure cost (STAGE environment = another AWS account + EKS cluster)
- ⚠️ STAGE environment drift from PROD (different data, config, versions)
- ⚠️ Merge conflicts can be severe after long divergence

**Mitigation:**
- Merge DEV → feature branch weekly (keep divergence under 1 week)
- Limit to one feature branch at a time in STAGE
- Use feature flags for multiple concurrent long features
- Automated conflict detection (CI job that attempts merge daily)
- STAGE environment parity with PROD (same data snapshots, config)

**Best For:**
- Architectural changes (database schema migrations, API breaking changes)
- Features requiring extensive refactoring across many services
- Experiments that might be cancelled (don't want code in main branch)
- Teams with strong Git discipline and conflict resolution skills

---

### Option 3: Hybrid — Feature Flags + Short-Lived Feature Branches

**Flow:**
- Long features developed in feature branch initially (first 1-2 sprints)
- Deployed to STAGE for early validation and stakeholder demos
- When ~70% complete and stable, merge to DEV with feature flag OFF
- Continue development in DEV with flag OFF (remaining 1-2 sprints)
- Flip flag when ready for UAT in QA environment

**Jira Flow:**
- Cards in "In Progress" while in feature branch
- Move to QA column when merged to DEV (even if flag OFF)
- Move to UAT when flag enabled in QA environment

**Benefits:**
- ✅ Early isolation reduces initial risk (unstable code doesn't affect DEV)
- ✅ Late integration discovers issues before release (not at the last minute)
- ✅ Flag provides safety net during final testing
- ✅ Shorter branch lifetime = fewer merge conflicts
- ✅ Can demo in STAGE, then test in QA with real data

**Risks:**
- ⚠️ More complex workflow (branch → merge → flag → enable)
- ⚠️ Still need STAGE environment (but can be shared by all features)
- ⚠️ Timing decision: when to merge to DEV? (requires judgment)
- ⚠️ Both branch management AND flag management overhead

**Mitigation:**
- Clear policy: merge to DEV when feature is "code complete" (all functionality implemented, even if buggy)
- STAGE environment shared by all features (time-boxed: Feature A gets week 1-2, Feature B gets week 3-4)
- Flag cleanup same as Option 1

**Best For:**
- Features with uncertain requirements (need early feedback in STAGE)
- Features that need both isolation (early) and integration (late)
- Teams transitioning from feature branches to trunk-based development

---

### Recommendation for This Project

**Primary: Option 1 (Feature Flags)** for most long features:
- Monorepo with many services → branch conflicts are expensive
- Weekly release cadence → need continuous integration
- Use feature flag service (LaunchDarkly, Unleash, or simple config service in AWS AppConfig)

**Fallback: Option 2 (Feature Branch + STAGE)** only for:
- Breaking changes that can't be hidden behind flags (database schema, API contracts)
- **Rule:** Maximum one feature branch at a time in STAGE

**Avoid: Option 3 (Hybrid)** unless team has experience with both approaches — adds complexity without clear benefit over Option 1.

---

## 8. Visualization Structure

To compare these options, we've created three separate visualizations:

```
index.html                    → Landing page with option comparison
├── batch-merge.html         → Current workflow (short features, weekly releases)
│   └── batch-merge.js       → Animation: 3-week cycle with test failures and reverts
├── feature-flags.html       → Option 1: Long feature with flags
│   └── feature-flags.js     → Animation: 3-sprint feature, flag toggle, canary release
└── feature-branch.html      → Option 2: Long feature with STAGE environment
    └── feature-branch.js    → Animation: feature branch, merge conflicts, integration

(Option 3 not visualized — adds complexity without unique trade-offs)
```

**Each visualization page includes:**
- Animated D3.js workflow (top)
- Architectural context section (bottom):
  - Pros, cons, risks
  - When to use this option
  - Mitigation strategies
  - Real-world scenarios

**Landing page shows:**
- Problem statement
- 3 cards linking to each option
- Trade-off comparison table
- Recommendation summary
