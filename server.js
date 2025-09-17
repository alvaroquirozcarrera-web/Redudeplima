import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({ origin: true }));

const API_KEY = process.env.GEMINI_API_KEY;

// Nueva función que formatea la pregunta para la IA
function generatePrompt(userText, history) {
  const customPrompt = `
  Eres un asistente virtual de la Universidad de Piura (UDEP).
  Responde de manera concisa, amable y con un estilo moderno.
  Tus respuestas deben seguir SIEMPRE este formato estricto de **Markdown**:

  **Hola [nombre de usuario],**

  #### [Título relacionado a la pregunta]

  [Definición concisa y clara en un solo párrafo]

  **Ejemplos:**
  1. [Ejemplo 1, conciso y claro]
  2. [Ejemplo 2, conciso y claro]
  3. [Ejemplo 3, conciso y claro]

  **En resumen:**
  [Un resumen final en un solo párrafo]

  **Chiste UDEP:**
  [Un chiste corto y gracioso sobre la vida universitaria en la UDEP]

  Asegúrate de que cada sección esté presente, con los títulos en negrita y las listas numeradas. No incluyas ningún texto adicional ni comentarios fuera del formato.

  Mi nombre de usuario es Alvaro.
  La pregunta del usuario es: "${userText}"
  `;

  // Combinar el historial con el nuevo prompt
  const contents = [...history, { role: "user", parts: [{ text: customPrompt }] }];
  
  return contents;
}

app.post('/api/generate', async (req, res) => {
  try {
    const { contents } = req.body;
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;
    
    // Generar el prompt con el formato solicitado
    const formattedContents = generatePrompt(contents[contents.length - 1].parts[0].text, contents.slice(0, -1));

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: formattedContents }),
    });
    
    const data = await response.json();
    res.status(response.ok ? 200 : response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: 'Error interno', details: err.toString() });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Servidor backend en http://localhost:${PORT}`));