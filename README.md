# Release Management Strategy Visualizations

Interactive D3.js visualizations comparing release management strategies for a monorepo with multiple services. Built to support decision-making around how to handle regular sprint work vs. long-running features.

**Live demo:** https://cicd-demo.ganibek.com

## What's Inside

Four animated visualizations showing different approaches to release management:

| Strategy | Description | Best For |
|----------|-------------|----------|
| **Batch Merge** | Weekly DEV → QA → PROD merges | Bug fixes, 1-sprint features |
| **Feature Flags** | Code merges continuously, features hidden behind flags | Long features (3+ sprints) |
| **Feature Branch + STAGE** | Isolated branch with dedicated environment | Architectural changes |
| **Polyrepo (Independent Release)** | Each service in its own repo, shipped when ready | Decoupled services, separate teams |

Each visualization shows:
- Jira board pipeline (card transitions through columns)
- Git & deployment pipeline (branches, merges, EKS deployments)
- Actor interactions (Developer, Analyst, Business)
- Test indicators, approval flows, and failure scenarios

## Quick Start

No build step required. Open `index.html` in a browser:

```bash
npx http-server -p 8000
# Open http://localhost:8000
```

## Project Structure

```
├── index.html              # Landing page — strategy comparison
├── batch-merge.html/.js    # Batch merge workflow visualization
├── feature-flags.html/.js  # Feature flags workflow visualization
├── feature-branch.html/.js # Feature branch + STAGE visualization
├── polyrepo.html/.js       # Polyrepo independent-release visualization
├── agile/                  # Business stakeholder presentation (Slidev)
│   ├── slides.md           # Presentation content
│   └── package.json        # Slidev dependencies
├── cloudformation.yaml     # AWS infrastructure (S3 + CloudFront)
├── deploy.sh               # Deployment script
├── DEPLOY.md               # Deployment instructions
├── TECHNICAL.md            # Detailed workflow documentation
└── PRESENTATION.md         # About the business presentation
```

## Tech Stack

- **D3.js v7** — SVG rendering and animation (loaded from CDN)
- **Plain HTML/CSS/JS** — no build step, no framework
- **Slidev** — business presentation (in `agile/` directory)
- **AWS** — private S3 + CloudFront + ACM + Route53 (HTTPS; within the free tier)

## Deployment

Deployed as a static site to AWS via **private S3 + CloudFront + ACM** (HTTPS, within the free tier):

```bash
AWS_PROFILE=personal ./deploy.sh
```

Served over HTTPS at `https://cicd-demo.ganibek.com`. See [DEPLOY.md](DEPLOY.md) for details. Infrastructure is defined in `cloudformation.yaml`.

## Context

This project models a team operating a monorepo with branch-based deployments:
- **DEV** → **QA** → **PROD** (each branch deploys to its own EKS cluster)
- Weekly release cadence for regular work
- The challenge: how to handle features that take 3+ sprints without blocking releases

The visualizations compare trade-offs between approaches and are designed for presenting to stakeholders.

## License

MIT
