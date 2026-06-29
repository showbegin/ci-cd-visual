#!/bin/bash
set -e

# Private S3 + CloudFront + ACM (HTTPS). Within the AWS free tier (~$0/mo).
# Region MUST be us-east-1: ACM certs for CloudFront must live there.
STACK_NAME="cicd-demo-website"
REGION="us-east-1"
PROFILE="${AWS_PROFILE:-personal}"

echo "Looking up Route53 hosted zone for ganibek.com..."
HOSTED_ZONE_ID=$(aws route53 list-hosted-zones-by-name \
  --dns-name ganibek.com \
  --query 'HostedZones[0].Id' \
  --output text --profile "$PROFILE" | cut -d'/' -f3)

if [ -z "$HOSTED_ZONE_ID" ] || [ "$HOSTED_ZONE_ID" = "None" ]; then
  echo "Error: Could not find hosted zone for ganibek.com"
  exit 1
fi
echo "Found hosted zone: $HOSTED_ZONE_ID"

echo ""
echo "Deploying stack (private S3 + CloudFront + ACM)..."
echo "First run takes ~10-15 min (ACM DNS validation + CloudFront rollout)."
aws cloudformation deploy \
  --template-file cloudformation.yaml \
  --stack-name "$STACK_NAME" \
  --region "$REGION" \
  --profile "$PROFILE" \
  --parameter-overrides HostedZoneId="$HOSTED_ZONE_ID" \
  --no-fail-on-empty-changeset

BUCKET_NAME=$(aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" --profile "$PROFILE" \
  --query 'Stacks[0].Outputs[?OutputKey==`BucketName`].OutputValue' --output text)
DIST_ID=$(aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" --profile "$PROFILE" \
  --query 'Stacks[0].Outputs[?OutputKey==`DistributionId`].OutputValue' --output text)
WEBSITE_URL=$(aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" --profile "$PROFILE" \
  --query 'Stacks[0].Outputs[?OutputKey==`WebsiteURL`].OutputValue' --output text)

echo ""
echo "Uploading static files to s3://$BUCKET_NAME ..."
aws s3 sync . "s3://$BUCKET_NAME/" \
  --profile "$PROFILE" \
  --region "$REGION" \
  --exclude "*" \
  --include "*.html" \
  --include "*.js" \
  --exclude "agile/*" \
  --exclude "node_modules/*"

echo ""
echo "Invalidating CloudFront cache..."
aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "/*" --profile "$PROFILE" >/dev/null

echo ""
echo "✅ Deployment complete!"
echo "Website (HTTPS): $WEBSITE_URL"
echo "Note: a brand-new distribution can take a few more minutes to serve globally."
