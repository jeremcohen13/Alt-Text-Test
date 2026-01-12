# Gemini Alt Text Generator

Tiny Vercel endpoint that converts Shopify image URLs to AI-generated alt text.

## Setup

### 1. Get a Gemini API Key
- Go to https://aistudio.google.com/apikey
- Create a new API key

### 2. Deploy to Vercel

**Option A: Via GitHub**
1. Push this folder to a GitHub repo
2. Go to vercel.com → New Project → Import your repo
3. Add environment variable: `GEMINI_API_KEY` = your key
4. Deploy

**Option B: Via Vercel CLI**
```bash
npm i -g vercel
cd gemini-alt-text
vercel --prod
# When prompted, add GEMINI_API_KEY as an environment variable
```

### 3. Test It
```bash
curl -X POST https://your-project.vercel.app/api/generate-alt \
  -H "Content-Type: application/json" \
  -d '{"imageUrl": "https://cdn.shopify.com/s/files/1/xxxx/product.jpg"}'
```

### 4. Configure Shopify Flow

In your Flow, replace the Gemini step with an HTTP Request:

- **Method:** POST
- **URL:** `https://your-project.vercel.app/api/generate-alt`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
  "imageUrl": "{{ product.media.image.url }}"
}
```

The response will be:
```json
{
  "altText": "Navy blue men's polo shirt with embroidered logo on chest",
  "success": true
}
```

Use `{{ response.altText }}` in your GraphQL mutation.

## Customizing the Prompt

Edit the prompt in `api/generate-alt.js` to match your brand voice or requirements.
