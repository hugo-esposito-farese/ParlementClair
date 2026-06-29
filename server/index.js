import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
app.use(cors());
app.use(express.json());

if (!process.env.ANTHROPIC_API_KEY) {
  console.warn('[server] WARNING: ANTHROPIC_API_KEY is not set. All requests will fail.');
}

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── Prompts ────────────────────────────────────────────────────────────────

function promptBeforeAfter(query) {
  return `Tu es un expert juridique. L'utilisateur cherche : "${query}"

Génère un tableau Avant/Après expliquant ce que cette loi française a changé.

Réponds UNIQUEMENT avec le JSON brut ci-dessous, sans aucun texte avant ou après, sans balises markdown :
{"rows":[{"theme":"Nom du thème","avant":"Ce qui existait avant","apres":"Ce qui change après"}]}

Génère 5 à 6 lignes pertinentes et concises.`;
}

function promptKid(query) {
  return `Tu es un professeur bienveillant qui explique les lois à des enfants de 10 ans.

Explique cette loi française à un enfant de 10 ans : "${query}"

Utilise des mots simples, des exemples du quotidien, un ton chaleureux. Tu peux utiliser du **gras** pour les mots importants. Maximum 150 mots. Réponds directement sans introduction.`;
}

function promptCitizen(query) {
  return `Tu es un journaliste qui explique les lois au grand public.

Explique cette loi française à un citoyen ordinaire : "${query}"

4 à 5 phrases maximum. Ce qui change concrètement dans la vie quotidienne. Utilise du **gras** pour les points clés. Pas de jargon. Réponds directement sans introduction.`;
}

function promptExpert(query) {
  return `Tu es un juriste spécialisé en droit public français.

Analyse juridique de : "${query}"

Utilise des sous-titres ## et du **gras**. Couvre : fondements juridiques, obligations créées, sanctions, acteurs concernés, questions constitutionnelles. Maximum 400 mots.`;
}

function promptProscons(query) {
  return `Tu es un analyste politique. Loi analysée : "${query}"

Génère exactement 3 arguments POUR et 3 arguments CONTRE cette loi française.

Réponds UNIQUEMENT avec le JSON brut ci-dessous, sans aucun texte avant ou après, sans balises markdown :
{
  "for": [
    {"title": "Titre court de l'argument", "description": "Explication en 1 à 2 phrases."},
    {"title": "Titre court de l'argument", "description": "Explication en 1 à 2 phrases."},
    {"title": "Titre court de l'argument", "description": "Explication en 1 à 2 phrases."}
  ],
  "against": [
    {"title": "Titre court de l'argument", "description": "Explication en 1 à 2 phrases."},
    {"title": "Titre court de l'argument", "description": "Explication en 1 à 2 phrases."},
    {"title": "Titre court de l'argument", "description": "Explication en 1 à 2 phrases."}
  ]
}`;
}

// ─── JSON extraction ─────────────────────────────────────────────────────────

function extractJson(text) {
  // 1. Inside a ```json ... ``` code block
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlock) {
    const candidate = codeBlock[1].trim();
    try { JSON.parse(candidate); return candidate; } catch {}
  }
  // 2. First { ... } found anywhere in the text
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end > start) {
    const candidate = text.slice(start, end + 1);
    try { JSON.parse(candidate); return candidate; } catch {}
  }
  return text.trim();
}

// ─── Endpoint ────────────────────────────────────────────────────────────────

app.post('/api/analyze', async (req, res) => {
  const { query } = req.body;
  console.log(`[server] /api/analyze — query="${query}"`);

  if (!query?.trim()) {
    return res.status(400).json({ error: 'Le champ "query" est requis.' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: 'La variable d\'environnement ANTHROPIC_API_KEY n\'est pas définie sur le serveur.',
    });
  }

  const ask = (prompt) =>
    client.messages
      .create({ model: 'claude-sonnet-4-6', max_tokens: 1024, messages: [{ role: 'user', content: prompt }] })
      .then((m) => m.content[0].text);

  try {
    console.log('[server] firing 5 parallel Claude calls');
    const [beforeAfterRaw, kidRaw, citizenRaw, expertRaw, pronsConsRaw] = await Promise.all([
      ask(promptBeforeAfter(query)),
      ask(promptKid(query)),
      ask(promptCitizen(query)),
      ask(promptExpert(query)),
      ask(promptProscons(query)),
    ]);

    console.log('[server] all 5 responses received');
    console.log('[server] beforeAfter raw:', beforeAfterRaw.slice(0, 120));
    console.log('[server] proscons raw:', pronsConsRaw.slice(0, 120));

    const beforeAfterJson = extractJson(beforeAfterRaw);
    const pronsConsJson = extractJson(pronsConsRaw);

    const beforeAfter = JSON.parse(beforeAfterJson);
    const proscons = JSON.parse(pronsConsJson);

    // Validate proscons shape
    if (!Array.isArray(proscons.for) || !Array.isArray(proscons.against)) {
      console.error('[server] proscons bad shape, keys:', Object.keys(proscons));
      console.error('[server] proscons full raw:\n', pronsConsRaw);
      throw new Error(`Format proscons invalide. Clés reçues : ${Object.keys(proscons).join(', ')}`);
    }

    console.log('[server] sending full result');
    res.json({ beforeAfter, kid: kidRaw, citizen: citizenRaw, expert: expertRaw, proscons });
  } catch (err) {
    console.error('[server] error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/debug', (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY;
  res.json({ keyDetected: !!key, keyPrefix: key ? key.slice(0, 10) + '…' : null });
});

app.listen(3001, () => console.log('[server] running on http://localhost:3001'));
