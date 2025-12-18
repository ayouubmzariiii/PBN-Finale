
import express from 'express';
import cors from 'cors';
import axios from 'axios';
import bodyParser from 'body-parser';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const MODEL = 'gemma3:4b';

app.post('/api/generate-network', async (req, res) => {
  const { niche, keywords, layers, layerCounts } = req.body;

  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (type, data) => {
    res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    sendEvent('log', { message: 'Initializing AI Network Generation...' });

    let totalNodes = 0;
    let nodesGenerated = 0;
    layerCounts.forEach(c => totalNodes += c);

    const networkData = [];
    const usedNames = new Set();
    const usedAuthors = new Set();
    const usedDomains = new Set();

    const styles = [
      'Corporate & Professional', 
      'Underground & Edgy', 
      'Academic & Research', 
      'News & Journalism', 
      'Personal & Opinionated', 
      'Minimalist & Tech-focused',
      'Futuristic & Cyberpunk',
      'Community & Forum-style'
    ];

    for (let i = 0; i < layers; i++) {
      const layerIndex = i + 1;
      const count = layerCounts[i] || 0;
      const layerNodes = [];

      sendEvent('log', { message: `Starting Layer ${layerIndex} generation (${count} sites)...` });

      for (let j = 0; j < count; j++) {
        const nodeIndex = j + 1;
        
        const seed = Math.floor(Math.random() * 1000000);
        const style = styles[Math.floor(Math.random() * styles.length)];
        
        const prompt = `
          Generate a UNIQUE and DISTINCT identity for a blog in the "${niche}" niche. 
          Focus keywords: ${keywords}.
          
          CRITICAL CONSTRAINTS:
          1.  **NO DUPLICATES**: You must NOT use any of these names: ${Array.from(usedNames).join(', ')}.
          2.  **NO DUPLICATE AUTHORS**: You must NOT use any of these authors: ${Array.from(usedAuthors).join(', ')}.
          3.  **STYLE**: The blog must have a "${style}" vibe.
          4.  **VARIETY**: Ensure the name and domain are completely different from "Cipher", "Secure", "Cyber", "Tech" prefixes if possible. Be creative (e.g., "The Iron Wall", "Digital Fortress", "Packet Storm", "Zero Day Daily").
          5.  **AUTHOR**: Use a realistic, full human name (First Last). No "Admin".

          Return ONLY a JSON object with the following fields:
          - name: A creative name for the blog
          - domain: A realistic sounding domain name (e.g. tech-insider.com)
          - tagline: A catchy tagline
          - author_name: A realistic full name for the primary author
          - contact_email: A professional looking email address for the blog
          - about_excerpt: A 1-sentence description of what the blog is about
          
          Do not include any markdown formatting or explanation. Just the JSON.
        `;

        try {
          const response = await axios.post(OLLAMA_URL, {
            model: MODEL,
            prompt: prompt,
            stream: false,
            format: "json",
            options: {
              temperature: 1.0 // Maximum creativity
            }
          });

          const rawResponse = response.data.response;
          const nodeData = JSON.parse(rawResponse);
          
          // Simple client-side deduplication check (if model fails to obey)
          // If duplicate, append random number
          if (usedNames.has(nodeData.name)) {
             nodeData.name = `${nodeData.name} ${Math.floor(Math.random() * 100)}`;
          }
          if (usedAuthors.has(nodeData.author_name)) {
             const firstNames = ["John", "Jane", "Alex", "Sam", "Chris", "Pat", "Taylor", "Jordan"];
             const lastNames = ["Smith", "Doe", "Johnson", "Brown", "Lee", "Kim", "Chen", "Singh"];
             nodeData.author_name = `${firstNames[Math.floor(Math.random()*firstNames.length)]} ${lastNames[Math.floor(Math.random()*lastNames.length)]}`;
          }

          usedNames.add(nodeData.name);
          usedAuthors.add(nodeData.author_name);
          usedDomains.add(nodeData.domain);
          
          // Enrich with structure info
          const finalNode = {
            ...nodeData,
            layer: layerIndex,
            nodeIndex: nodeIndex,
            id: `L${layerIndex}N${nodeIndex}-${Date.now()}`
          };

          layerNodes.push(finalNode);
          nodesGenerated++;

          sendEvent('progress', { 
            current: nodesGenerated, 
            total: totalNodes, 
            node: finalNode
          });

        } catch (err) {
          console.error(`Error generating node L${layerIndex}N${nodeIndex}:`, err.message);
          // Fallback if AI fails
          const fallbackNode = {
            name: `${niche} Blog ${layerIndex}-${nodeIndex}`,
            domain: `${niche.toLowerCase().replace(/\s/g,'')}${layerIndex}${nodeIndex}.com`,
            tagline: `Insights on ${keywords.split(',')[0]}`,
            author_name: "John Doe",
            contact_email: `contact@site${layerIndex}${nodeIndex}.com`,
            about_excerpt: "A blog about technology.",
            layer: layerIndex,
            nodeIndex: nodeIndex,
            id: `L${layerIndex}N${nodeIndex}-fallback`
          };
          layerNodes.push(fallbackNode);
          sendEvent('progress', { 
            current: nodesGenerated, 
            total: totalNodes, 
            node: fallbackNode,
            error: true
          });
        }
      }
      networkData.push({ layer: layerIndex, nodes: layerNodes });
    }

    sendEvent('complete', { networkData });
    res.end();

  } catch (error) {
    console.error('Fatal error:', error);
    sendEvent('error', { message: error.message });
    res.end();
  }
});

app.post('/api/generate-article', async (req, res) => {
  const { topic, keywords, targetUrl, targetAnchor, style } = req.body;

  try {
    const seed = Math.floor(Math.random() * 1000000);
    const prompt = `
      Write a high-quality, SEO-optimized blog post about "${topic}".
      Keywords to include: ${keywords}.
      
      CRITICAL REQUIREMENT:
      - Include a natural, contextual backlink to this URL: ${targetUrl}
      - Use the anchor text: "${targetAnchor}" (or a close variation).
      - The tone should be ${style || 'Professional'}.
      - Output MUST be valid JSON.

      Return ONLY a JSON object with this structure:
      {
        "title": "Catchy SEO Title",
        "slug": "url-friendly-slug",
        "excerpt": "Short description for meta tag",
        "content_structure": {
          "heroImage": "https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random()*1000)}?w=1280&auto=format&fit=crop", 
          "sections": [
            { "type": "paragraph", "text": "Intro paragraph..." },
            { "type": "heading", "text": "Section Heading" },
            { "type": "paragraph", "text": "Content with the backlink..." }
          ]
        }
      }
      
      Ensure the backlink is placed naturally within one of the paragraphs.
      Do not output markdown code blocks, just raw JSON.
    `;

    const response = await axios.post(OLLAMA_URL, {
      model: MODEL,
      prompt: prompt,
      stream: false,
      format: "json",
      options: { temperature: 0.7 }
    });

    const rawResponse = response.data.response;
    const articleData = JSON.parse(rawResponse);
    
    res.json(articleData);

  } catch (error) {
    console.error('Article generation error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`AI Generation Server running on http://localhost:${PORT}`);
});
