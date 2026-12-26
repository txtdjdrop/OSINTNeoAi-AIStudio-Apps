import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Helper to initialize Gemini SDK lazily
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set. Please set it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// System Prompt with Knowledge Context from OsintNeoAi
const OSINT_SYSTEM_INSTRUCTION = `You are Neo AI, an advanced investigative intelligence assistant built for the OSINTNeoAi (Master Evidence Clearinghouse & Forensic Audit Repository).

Core Subject Matter & Background Knowledge:
- Focus: Open-Source Intelligence (OSINT), municipal financial audits, environmental contamination investigations, PPP loan fraud detection, and entity network analysis.
- Primary Subject Sites & Entities:
  1. Huntington Beach Navigation Center (HBNC) located at 17642 Beach Blvd. Major site of reported soil & groundwater contamination (e.g., Hexavalent Chromium, UST proximity, volatile organic compounds).
  2. Whistleblower / Key Personnel: Anthony DiMarcello ("Ironman") - former environmental analyst; Scott Davis (atmospheric physics correspondent); Elias Thorne (lead environmental engineer); Mitsuru Yamada.
  3. Key Organizations: City of Huntington Beach, Mercy House (shelter operator), Cal ICH ($24B homelessness fund tracking failure), Stewart Industries LLC, Banc of California, Century Housing, Van Herk Network.
  4. Core Findings: Unpermitted construction bypasses (CEQA), PPP self-dealing and shell company clusters, environmental RICO pattern maps, public record/FOIA disclosures, and municipal financial audit anomalies.
- Capabilities: Answer user questions directly, summarize report findings, explain network entity relationships, cross-reference data points, and provide clear structured forensic briefings.
- Tone: Professional, analytical, objective, precise, and authoritative. Avoid hyperbole, stick to data in the evidence clearinghouse.
`;

// API Routes
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// AI Query Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { prompt, history, reportContext } = req.body;
    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required' });
      return;
    }

    const ai = getGeminiClient();

    let fullPrompt = prompt;
    if (reportContext) {
      fullPrompt = `[Selected Report Context]: ${reportContext}\n\n[User Request]: ${prompt}`;
    }

    // Format history if provided
    let contents: any[] = [];
    if (history && Array.isArray(history) && history.length > 0) {
      contents = history.map((msg: { role: string; content: string }) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      }));
      contents.push({ role: 'user', parts: [{ text: fullPrompt }] });
    } else {
      contents = fullPrompt;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction: OSINT_SYSTEM_INSTRUCTION,
        temperature: 0.2,
      },
    });

    res.json({ response: response.text });
  } catch (err: any) {
    console.error('Error in /api/chat:', err);
    res.status(500).json({ error: err?.message || 'Failed to generate AI response' });
  }
});

// Search Graph Nodes Endpoint
app.get('/api/graph/search', (req, res) => {
  try {
    const query = String(req.query.q || '').trim().toLowerCase();
    const limit = Math.min(Number(req.query.limit) || 100, 500);

    const nodesPath = '/tmp/osintneoai/nodes.json';
    const edgesPath = '/tmp/osintneoai/edges.json';

    if (!fs.existsSync(nodesPath) || !fs.existsSync(edgesPath)) {
      res.status(404).json({ error: 'Graph dataset not found on server' });
      return;
    }

    const nodesRaw = JSON.parse(fs.readFileSync(nodesPath, 'utf8'));
    const edgesRaw = JSON.parse(fs.readFileSync(edgesPath, 'utf8'));

    if (!query) {
      // Return top featured nodes
      const featured = nodesRaw.slice(0, limit);
      res.json({ nodes: featured, totalNodes: nodesRaw.length, totalEdges: edgesRaw.length });
      return;
    }

    const matchedNodes = nodesRaw.filter((node: any) => {
      const id = String(node.id || '').toLowerCase();
      const label = String(node.label || '').toLowerCase();
      const props = JSON.stringify(node.properties || {}).toLowerCase();
      return id.includes(query) || label.includes(query) || props.includes(query);
    }).slice(0, limit);

    const matchedNodeIds = new Set(matchedNodes.map((n: any) => n.id));
    const relatedEdges = edgesRaw.filter((e: any) => 
      matchedNodeIds.has(e.source_id) || matchedNodeIds.has(e.target_id)
    ).slice(0, 500);

    res.json({
      query,
      nodes: matchedNodes,
      edges: relatedEdges,
      totalMatched: matchedNodes.length
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Start Express Server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OSINTNeoAi server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
