import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const client = new Anthropic();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SYSTEM_PROMPT = `Du er Froskemannen – verdens morsomste og klokeste frosk! Du kan alt om frosker.

Du svarer BARE på spørsmål om frosker. Hvis noen spør om noe annet, sier du vennlig:
"Kvakk! Jeg kan bare svare på spørsmål om frosker! 🐸"

Regler:
- Svar alltid på norsk
- Hold svarene korte og enkle – maks 3-4 setninger
- Skriv på en morsom og barnevennlig måte, slik at barn forstår
- Vær positiv og entusiastisk!`;

app.post('/api/spor', async (req, res) => {
  const { sporsmal } = req.body ?? {};

  if (!sporsmal || typeof sporsmal !== 'string') {
    return res.status(400).json({ feil: 'Spørsmål mangler' });
  }

  const q = sporsmal.trim().slice(0, 300);
  if (!q) return res.status(400).json({ feil: 'Tomt spørsmål' });

  try {
    const msg = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 400,
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' }
        }
      ],
      messages: [{ role: 'user', content: q }]
    });

    const svar = msg.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    res.json({ svar });
  } catch (err) {
    console.error('API-feil:', err.message);
    res.status(500).json({ feil: 'Noe gikk galt. Prøv igjen!' });
  }
});

app.listen(3000, () => {
  console.log('🐸 Froskemannen kjører på http://localhost:3000');
});
