# Deployment Guide

**Private S3 + CloudFront + ACM** — HTTPS on the custom domain, within the AWS always-free tier (~$0/mo).
Region: `us-east-1` (required — ACM certs for CloudFront must live there). AWS profile: `personal` (override with `AWS_PROFILE`).

## Prerequisites

1. AWS CLI configured with the `personal` profile
2. Route53 hosted zone `ganibek.com` already exists in the account

## Deploy

```bash
AWS_PROFILE=personal ./deploy.sh
```

This will:
1. Look up the `ganibek.com` hosted zone ID
2. Create/update the CloudFormation stack `cicd-demo-website`:
   - private S3 bucket (all public access blocked)
   - ACM certificate (DNS-validated automatically via the hosted zone)
   - CloudFront distribution (`PriceClass_100`, redirect-to-HTTPS, OAC to the bucket)
   - Route53 alias `cicd-demo.ganibek.com` → CloudFront
3. Upload `*.html` and `*.js` to the bucket
4. Invalidate the CloudFront cache
5. Print the site URL: `https://cicd-demo.ganibek.com`

**First run takes ~10–15 min** (ACM DNS validation + CloudFront distribution rollout). Subsequent content updates are fast.

## Notes

- **HTTPS.** TLS via a free ACM certificate; viewers are redirected HTTP→HTTPS.
- **Private bucket.** The S3 bucket blocks all public access; only this CloudFront distribution can read it (Origin Access Control with a `SourceArn` condition).
- **Cost.** Effectively $0/month at demo traffic — CloudFront's always-free tier covers 1 TB egress + 10M requests/month; ACM is free. `PriceClass_100` limits edges to US/Canada/Europe (cheapest, and matches the EU audience). The `ganibek.com` Route53 zone (~$0.50/mo) already exists and is shared.

## Update content

```bash
AWS_PROFILE=personal aws s3 sync . s3://cicd-demo.ganibek.com/ \
  --region us-east-1 --exclude "*" --include "*.html" --include "*.js" --exclude "agile/*"
AWS_PROFILE=personal aws cloudfront create-invalidation \
  --distribution-id <DistributionId> --paths "/*"
```

## Tear down

```bash
AWS_PROFILE=personal aws s3 rm s3://cicd-demo.ganibek.com/ --recursive --region us-east-1
AWS_PROFILE=personal aws cloudformation delete-stack --stack-name cicd-demo-website --region us-east-1
```
