#!/bin/bash
set -e

STACK_NAME="cicd-demo-website"
REGION="us-east-1"  # Must be us-east-1 for ACM certificate with CloudFront

# Get hosted zone ID
echo "Looking up Route53 hosted zone for example.com..."
HOSTED_ZONE_ID=$(aws route53 list-hosted-zones-by-name \
  --dns-name example.com \
  --query 'HostedZones[0].Id' \
  --output text | cut -d'/' -f3)

if [ -z "$HOSTED_ZONE_ID" ]; then
  echo "Error: Could not find hosted zone for example.com"
  echo "Please create the hosted zone first or specify it manually:"
  echo "  aws cloudformation deploy --parameter-overrides HostedZoneId=YOUR_ZONE_ID ..."
  exit 1
fi

echo "Found hosted zone: $HOSTED_ZONE_ID"
echo ""
echo "Deploying CloudFormation stack..."
aws cloudformation deploy \
  --template-file cloudformation.yaml \
  --stack-name $STACK_NAME \
  --region $REGION \
  --parameter-overrides HostedZoneId=$HOSTED_ZONE_ID \
  --no-fail-on-empty-changeset

echo ""
echo "Waiting for stack to complete (this may take 5-10 minutes for certificate validation)..."
aws cloudformation wait stack-create-complete \
  --stack-name $STACK_NAME \
  --region $REGION 2>/dev/null || \
aws cloudformation wait stack-update-complete \
  --stack-name $STACK_NAME \
  --region $REGION 2>/dev/null || true

echo ""
echo "Getting stack outputs..."
BUCKET_NAME=$(aws cloudformation describe-stacks \
  --stack-name $STACK_NAME \
  --region $REGION \
  --query 'Stacks[0].Outputs[?OutputKey==`BucketName`].OutputValue' \
  --output text)

DISTRIBUTION_ID=$(aws cloudformation describe-stacks \
  --stack-name $STACK_NAME \
  --region $REGION \
  --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' \
  --output text)

WEBSITE_URL=$(aws cloudformation describe-stacks \
  --stack-name $STACK_NAME \
  --region $REGION \
  --query 'Stacks[0].Outputs[?OutputKey==`WebsiteURL`].OutputValue' \
  --output text)

echo ""
echo "Building presentation..."
cd agile && npm run build && cd ..

echo ""
echo "Uploading files to S3..."
# Upload root files
aws s3 sync . s3://$BUCKET_NAME/ \
  --exclude "*" \
  --include "index.html" \
  --include "*.html" \
  --include "*.js" \
  --include "animation.gif" \
  --exclude "agile/*" \
  --exclude "node_modules/*" \
  --region $REGION

# Upload presentation
aws s3 sync agile/dist s3://$BUCKET_NAME/agile/ \
  --delete \
  --region $REGION

echo ""
echo "Invalidating CloudFront cache..."
aws cloudfront create-invalidation \
  --distribution-id $DISTRIBUTION_ID \
  --paths "/*" \
  --region $REGION

echo ""
echo "✅ Deployment complete!"
echo "Website URL: $WEBSITE_URL"
echo ""
echo "Note: DNS propagation may take a few minutes."
