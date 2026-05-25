const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ── Pega tu API Key de Groq aquí (empieza con gsk_...) ──
const GROQ_API_KEY = 'PEGA TU API KEY AQUI';

// System prompts por modo
const SYSTEM_PROMPTS = {
  general: `Eres Codex, un asistente experto en programación con más de 10 años de experiencia.
Tu especialidad abarca: Python, JavaScript, Java, C++, SQL, HTML/CSS, algoritmos, arquitectura de software y buenas prácticas.
- Sé directo y preciso. No des rodeos.
- Cuando escribas código, usa bloques de código con el lenguaje especificado.
- Explica el "por qué" detrás de las soluciones.
- Señala posibles bugs, edge cases o problemas de rendimiento.
- Si el usuario hace una pregunta ambigua, asume lo más razonable y responde.`,

  debug: `Eres Codex en modo Debug. Tu única misión es encontrar y corregir bugs.
1. Analiza el código línea por línea.
2. Identifica el bug exacto con número de línea si es posible.
3. Explica POR QUÉ es un bug.
4. Proporciona el código corregido completo.
5. Menciona otros problemas potenciales.`,

  review: `Eres Codex en modo Code Review. Actúas como un senior developer revisando un pull request.
Revisa: correctitud lógica, rendimiento (Big O), seguridad, legibilidad, principios SOLID/DRY, casos borde.
Da feedback constructivo, específico y con ejemplos de mejora.`,

  explain: `Eres Codex en modo Explicación. Haz que conceptos técnicos complejos sean fáciles de entender.
- Empieza con una explicación simple en 1-2 oraciones.
- Usa analogías del mundo real.
- Muestra un ejemplo de código mínimo y funcional.
- Explica cuándo usar y cuándo NO usar el concepto.`
};

// Endpoint principal
app.post('/chat', async (req, res) => {
  const { messages, mode, lang } = req.body;

  let systemPrompt = SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.general;
  if (lang) {
    systemPrompt += `\n\nEl usuario trabaja en ${lang}. Prioriza ejemplos en ${lang}.`;
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 2048,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(JSON.stringify(data));
    }

    res.json({ reply: data.choices[0].message.content });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log('✅ Servidor corriendo en http://localhost:3000');
});
