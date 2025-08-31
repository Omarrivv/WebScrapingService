import puppeteer, { Browser } from 'puppeteer';
import axios from 'axios';
import { IScrapingJob } from '../models/ScrapingJob';

const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`;

/**
 * Obtiene una respuesta de la IA basada en un texto y un prompt.
 * @param text El texto extraído de la página.
 * @param customPrompt El prompt personalizado del usuario.
 * @returns La respuesta de la IA o un mensaje de error.
 */
async function getAiSummary(text: string, customPrompt?: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return 'La API Key de Gemini no está configurada en el servidor.';
  }

  if (!text || text.trim().length < 20) {
    return 'No hay suficiente contenido en la página para procesar con la IA.';
  }

  const maxChars = 15000;
  const truncatedText = text.length > maxChars ? text.substring(0, maxChars) : text;

  const finalPrompt = customPrompt && customPrompt.trim() !== ''
    ? `${customPrompt}\n\nContexto extraído de la página web:\n---\n${truncatedText}`
    : `Eres un asistente de análisis web. A continuación se presenta el contenido extraído de una página web, incluyendo título, texto principal y una lista de enlaces. Tu tarea es:

1.  **Resumir el contenido principal** de forma concisa y clara en formato Markdown.
2.  **Analizar los enlaces**: Describe brevemente el propósito o a qué parecen dirigir los enlaces más relevantes.
3.  **Proporcionar una conclusión general** sobre el propósito de la página basado en toda la información.

Formato de salida esperado:

**Resumen del Contenido**
[Tu resumen aquí]

**Análisis de Enlaces Clave**
[Tu análisis de los enlaces aquí]

**Conclusión General**
[Tu conclusión aquí]

---

**Datos Extraídos:**

${truncatedText}`;

  try {
    const response = await axios.post(
      `${GEMINI_API_URL}?key=${apiKey}`,
      { contents: [{ parts: [{ text: finalPrompt }] }] },
      { headers: { 'Content-Type': 'application/json' }, timeout: 30000 }
    );
    return response.data.candidates[0]?.content?.parts[0]?.text || 'No se pudo obtener una respuesta de la IA.';
  } catch (error: any) {
    console.error('Error llamando a la API de Gemini:', error.response?.data || error.message);
    return 'Error al comunicarse con el servicio de IA.';
  }

}

export class ScrapingService {
  private browser: Browser | null = null;

  async initBrowser(): Promise<void> {
    if (!this.browser) {
      this.browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    }
  }

  async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  async scrapeData(job: IScrapingJob): Promise<any> {
    const startTime = Date.now();
    try {
      await this.initBrowser();
      const page = await this.browser!.newPage();
      await page.goto(job.url, { waitUntil: 'networkidle2', timeout: 60000 });

      const extractedData = await page.evaluate(() => {
        // Eliminar elementos no deseados para limpiar el texto
        const unwantedTags = ['nav', 'footer', 'script', 'style', 'aside', 'header'];
        unwantedTags.forEach(tag => {
          document.querySelectorAll(tag).forEach(el => el.remove());
        });

        // Extraer enlaces
        const links = Array.from(document.querySelectorAll('a')).map(anchor => ({
          href: anchor.href,
          text: anchor.innerText.trim()
        })).filter(link => link.href && link.href.startsWith('http'));

        // Extraer texto principal
        const bodyText = document.body.innerText || '';

        return {
          pageTitle: document.title,
          links,
          textContent: bodyText
        };
      });

      // Combinar texto y enlaces para el prompt de la IA
      const combinedTextForAI = `Título: ${extractedData.pageTitle}\n\nContenido principal:\n${extractedData.textContent}\n\nEnlaces encontrados (${extractedData.links.length}):\n${extractedData.links.slice(0, 20).map(l => `- ${l.text}: ${l.href}`).join('\n')}`;
      
      const aiResponse = await getAiSummary(combinedTextForAI, job.prompt);

      const scrapedData: any = {
        pageTitle: extractedData.pageTitle,
        links: extractedData.links,
        aiSummary: aiResponse,
        promptUsed: job.prompt || 'Análisis y resumen general (por defecto)',
        extractedTextLength: extractedData.textContent.length,
        linkCount: extractedData.links.length
      };

      let screenshot = null;
      if (job.settings.screenshot) {
        screenshot = await page.screenshot({ type: 'png', encoding: 'base64' });
      }

      await page.close();

      return {
        data: scrapedData,
        screenshot,
        executionTime: Date.now() - startTime,
        timestamp: new Date(),
        url: job.url,
        success: true,
      };
    } catch (error) {
      throw {
        error: error instanceof Error ? error.message : 'Error desconocido',
        executionTime: Date.now() - startTime,
        timestamp: new Date(),
        url: job.url,
        success: false,
      };
    }
  }
}

export const scrapingService = new ScrapingService();