module.exports = async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { imageUrl } = req.body;

  if (!imageUrl) {
    return res.status(400).json({ error: 'imageUrl is required' });
  }

  try {
    // 1. Fetch the image from Shopify CDN
    const imageResponse = await fetch(imageUrl);
    
    if (!imageResponse.ok) {
      throw new Error(`Failed to fetch image: ${imageResponse.status}`);
    }

    // 2. Convert to base64
    const arrayBuffer = await imageResponse.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    
    // Determine mime type from URL or response
    const contentType = imageResponse.headers.get('content-type') || 'image/jpeg';

    // 3. Call Gemini API
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType: contentType,
                    data: base64,
                  },
                },
                {
                  text: `Generate alt text for this product image. The alt text should be:
- Concise (under 125 characters)
- Descriptive of the product shown
- Include color, style, and key visual details
- SEO-friendly
- Do NOT include "image of" or "photo of"

Return ONLY the alt text, nothing else.`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 100,
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorData = await geminiResponse.json();
      throw new Error(`Gemini API error: ${JSON.stringify(errorData)}`);
    }

    const geminiData = await geminiResponse.json();
    
    // 4. Extract the text from Gemini's response
    const altText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!altText) {
      throw new Error('No alt text generated');
    }

    // 5. Return clean response
    return res.status(200).json({ 
      altText,
      success: true 
    });

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ 
      error: error.message,
      success: false 
    });
  }
}
  }
}
