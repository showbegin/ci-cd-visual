# Deployment Guide

## Prerequisites

1. AWS CLI configured with credentials
2. Route53 hosted zone `example.com` already exists in your account
3. Deployment must be done in `us-east-1` region (required for ACM certificate with CloudFront)

## Deploy

```bash
./deploy.sh
```

This will:
1. Create CloudFormation stack with S3 bucket, CloudFront distribution, ACM certificate, and Route53 record
2. Upload `index.html`, `animation.js`, and `animation.gif` to S3
3. Invalidate CloudFront cache
4. Output the website URL: `https://cicd-demo.example.com`

## Manual Steps

If the hosted zone ID lookup fails, you can deploy manually:

1. Get your hosted zone ID:
```bash
aws route53 list-hosted-zones-by-name --dns-name example.com --query 'HostedZones[0].Id' --output text
```

2. Update `cloudformation.yaml` - replace the `HostedZoneId` resource with a parameter and pass it during deployment:
```bash
aws cloudformation deploy \
  --template-file cloudformation.yaml \
  --stack-name cicd-demo-website \
  --region us-east-1 \
  --parameter-overrides HostedZoneId=YOUR_ZONE_ID
```

## Deploy

```bash
./deploy.sh
```

This will:
1. Look up your Route53 hosted zone ID for `example.com`
2. Create CloudFormation stack with S3 bucket, CloudFront distribution, ACM certificate, and Route53 record
3. Wait for ACM certificate DNS validation (automatically creates validation CNAME record)
4. Upload `index.html`, `animation.js`, and `animation.gif` to S3
5. Invalidate CloudFront cache
6. Output the website URL: `https://cicd-demo.example.com`

**Note:** The deployment takes 5-10 minutes due to ACM certificate validation and CloudFront distribution creation.

## Manual Steps

If you need to manually create the DNS validation record for the certificate:

1. Check the stack events to get the validation CNAME:
```bash
aws cloudformation describe-stack-events \
  --stack-name cicd-demo-website \
  --region us-east-1 \
  --max-items 5
```

2. Create the CNAME record in Route53 using the values from the Certificate resource event.

## Certificate Validation

The ACM certificate will be automatically validated via DNS. This may take 5-10 minutes. You can check status:

```bash
aws cloudformation describe-stack-events \
  --stack-name cicd-demo-website \
  --region us-east-1 \
  --max-items 20
```

## Update Content

To update the website after initial deployment:

```bash
# Upload changed files
aws s3 sync . s3://cicd-demo.example.com/ \
  --exclude "*" \
  --include "index.html" \
  --include "animation.js" \
  --include "animation.gif" \
  --region us-east-1

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id $(aws cloudformation describe-stacks \
    --stack-name cicd-demo-website \
    --region us-east-1 \
    --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' \
    --output text) \
  --paths "/*" \
  --region us-east-1
```

## Important Notes

- **D3.js is loaded from CDN** (jsdelivr) - no need to upload node_modules
- **Region must be us-east-1** - ACM certificates for CloudFront must be in us-east-1
- **CloudFront serves globally** - users get fast performance from edge locations worldwide
- **Cost estimate**: $0-0.50/month (likely free tier for demo site traffic)

## Cleanup

To delete all resources:

```bash
aws cloudformation delete-stack --stack-name cicd-demo-website --region us-east-1
```

Note: You may need to empty the S3 bucket first if it contains files.
