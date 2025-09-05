addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)

  // Only process the specific endpoint
  if (url.pathname === '/v1/notification/inbound/ada' && request.method === 'POST') {
    try {
      // Read request body
      const body = await request.text()

      // Block ALL WhatsApp platform requests
      if (body.includes('"platform":"WA"')) {

        // Block the request
        return new Response(JSON.stringify({
          error: 'Blocked',
          message: 'WhatsApp platform requests are not allowed',
          platform: 'WA',
          timestamp: new Date().toISOString(),
          ray_id: request.headers.get('CF-Ray')
        }), {
          status: 403,
          headers: {
            'Content-Type': 'application/json',
            'X-Blocked-By': 'cloudflare-worker',
            'X-Block-Reason': 'whatsapp-platform'
          }
        })
      }

      // Allow other requests (reconstruct with original body)
      const newRequest = new Request(request, { body: body })
      return fetch(newRequest)

    } catch (error) {
      // If error reading body, pass through
      return fetch(request)
    }
  }

  // Pass through all other requests unchanged
  return fetch(request)
}