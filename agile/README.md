# Business User Presentation

Non-technical presentation explaining the new release management approach to business stakeholders.

## Development

```bash
npm run dev
```

Opens the presentation in your browser with hot reload.

## Build

```bash
npm run build
```

Builds the presentation to `dist/` directory with base path `/agile/`.

## Content

The presentation covers:
- Why we're changing the release process
- Three types of work (regular features, long features, big changes)
- Weekly testing cycle for business users
- What to expect and how to participate
- Benefits and Q&A

## Deployment

The presentation is automatically deployed when running the main deployment script:

```bash
cd ..
./deploy.sh
```

This builds the presentation and uploads it to S3 at `/agile/` path.

## Live URL

https://cicd-demo.ganibek.com/agile/index.html
