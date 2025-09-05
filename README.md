# Cloudflare Worker

## Purpose
This Cloudflare Worker script provides a security layer that blocks incoming WhatsApp platform requests to a specific API endpoint. It acts as a middleware filter at the edge, preventing WhatsApp-based notifications from reaching your backend services.

## Features
- **Platform-specific blocking**: Specifically targets and blocks requests containing (FOR EXAMPLE) `"platform":"WA"` in the request body
- **Selective endpoint protection**: Only processes requests to `<YOUR_API)` endpoint
- **Detailed error responses**: Returns structured JSON error messages with tracking information
- **Pass-through for other traffic**: All non-matching requests pass through unchanged
- **Error handling**: Gracefully handles body parsing errors

## How It Works
1. Intercepts all fetch requests to your domain
2. Checks if the request matches the target endpoint (`<YOUR_API>`) and is a POST request
3. Reads and inspects the request body for WhatsApp platform indicators
4. If WhatsApp platform is detected:
   - Returns a 403 Forbidden response with detailed error information
   - Includes tracking headers for debugging
5. If not WhatsApp or different endpoint:
   - Forwards the request unchanged to the origin

## Deployment

### Prerequisites
- Cloudflare account with Workers enabled
- Wrangler CLI installed (`npm install -g wrangler`)

### Steps
1. Configure your `wrangler.toml` file with your account details
2. Deploy the worker:
   ```bash
   wrangler publish worker.js
   ```
3. Configure the worker route in Cloudflare dashboard to match your domain

## Response Format

### Blocked Response (403)
```json
{
  "error": "Blocked",
  "message": "WhatsApp platform requests are not allowed",
  "platform": "WA",
  "timestamp": "2025-01-05T10:30:00.000Z",
  "ray_id": "cf-ray-id-here"
}
```

### Response Headers for Blocked Requests
- `Content-Type`: application/json
- `X-Blocked-By`: cloudflare-worker
- `X-Block-Reason`: whatsapp-platform

## Use Cases
- **Security compliance**: Enforce platform restrictions at the edge
- **Traffic filtering**: Prevent specific platform integrations
- **API protection**: Block unwanted notification sources
- **Compliance requirements**: Ensure only approved platforms can send notifications

## Configuration
Currently, the script is hardcoded to:
- Endpoint: `<YOUR_API>`
- Blocked platform: `WA` (WhatsApp)

To modify these values, edit the corresponding lines in the script:
- Line 9: Change the endpoint path
- Line 15: Modify the platform detection logic

## Monitoring
Monitor blocked requests through:
- Cloudflare Workers Analytics dashboard
- Custom logging to external services (can be added)
- Response headers include CF-Ray ID for request tracing

## Security Considerations
- This worker inspects request bodies, which may contain sensitive data
- Ensure your Cloudflare account has appropriate security measures
- Consider implementing rate limiting for the worker
- Review and audit blocking patterns regularly

## Performance Impact
- Minimal latency added (typically <5ms)
- Body parsing only occurs for matching endpoints
- Non-matching requests pass through without body inspection

## Troubleshooting
- **Worker not triggering**: Check route configuration in Cloudflare dashboard
- **All requests passing through**: Verify the endpoint path matches exactly
- **Error responses**: Check worker logs in Cloudflare dashboard
- **Body parsing errors**: Handled gracefully, request passes through
