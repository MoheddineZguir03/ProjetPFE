import Tesseract from 'tesseract.js';
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import path from 'path';

function extractEntities(text) {
  if (!text) return { dates: [], noms: [], prenoms: [] };

  // Dates labellisées (Date de naissance, Né le, Date d'expiration, etc.) + dates seules
  const datesLabeled = [...text.matchAll(
    /(?:date(?:\s+de\s+(?:naissance|naiss\.?|délivrance|validité|expiration))?|n[eé][e]?\s+le|délivr[eé]e?\s+le)\s*[:\-]?\s*(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{4}-\d{2}-\d{2})/gi
  )].map(m => m[1]);

  const datesStandalone = [...text.matchAll(
    /\b(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{4}-\d{2}-\d{2})\b/g
  )].map(m => m[0]);

  // Noms (après label Nom / Nom de famille / Name / Surname / Mr / Réalisé par / Nom de l'Encadrant / Établissement d'accueil)
  const noms = [...text.matchAll(
    /(?:nom(?:\s+de\s+(?:famille|l['']encadrant))?|name|surname|mr\.?|m\.?me\.?|r[eé]alis[eé]\s+par)\s*[:\-]?\s*([A-ZÀ-Ü][A-Za-zÀ-ÿ\-' ]+?)(?:\n|,|$)/gim
  )].map(m => m[1].trim()).filter(Boolean);

  // Prénoms (après label Prénom / First name / Given name / Mr / Réalisé par / Nom de l'Encadrant)
  const prenoms = [...text.matchAll(
    /(?:pr[eé]noms?|first\s+name|given\s+name|mr\.?|m\.?me\.?|r[eé]alis[eé]\s+par|nom\s+de\s+l['']encadrant)\s*[:\-]?\s*([A-ZÀ-Üa-zà-ÿ][A-Za-zÀ-ÿ\-' ]+?)(?:\n|,|$)/gim
  )].map(m => m[1].trim()).filter(Boolean);

  // Entreprises : label explicite OU forme juridique (SARL, SA, SAS, EURL, SNC, SPA, LLC, Ltd, Corp, Inc)
  const entreprisesLabeled = [...text.matchAll(
    /(?:(?:nom\s+)?(?:de\s+l[''])?(?:entreprise|soci[eé]t[eé]|organisation|employeur|client|fournisseur)|company|firm|[eé]tablissement\s+d['']accueil)\s*[:\-]?\s*([A-ZÀ-Ü][A-Za-zÀ-ÿ0-9\-'& ]+?)(?:\n|,|$)/gim
  )].map(m => m[1].trim());

  const entreprisesFormeJuridique = [...text.matchAll(
    /\b([A-ZÀ-Ü][A-Za-zÀ-ÿ0-9\-'& ]+?)\s+(S\.?A\.?S?\.?|SARL|EURL|SNC|SPA|SA|LLC|Ltd|Corp|Inc)\b/g
  )].map(m => m[0].trim());

  return {
    dates: [...new Set([...datesLabeled, ...datesStandalone])],
    noms: [...new Set(noms)],
    prenoms: [...new Set(prenoms)],
    entreprises: [...new Set([...entreprisesLabeled, ...entreprisesFormeJuridique])]
  };
}

const require = createRequire(import.meta.url);

async function ocrImage(filePath) {
  const { data: { text, confidence } } = await Tesseract.recognize(filePath, 'eng', {
    logger: () => {}
  });
  if (!confidence || confidence < 50) return '';
  return text.trim();
}

async function extractPdfText(filePath) {
  const pdfParse = require('pdf-parse');
  const buffer = readFileSync(filePath);
  const data = await pdfParse(buffer);
  return data.text?.trim() || '';
}

async function extractWordText(filePath) {
  const mammoth = require('mammoth');
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value?.trim() || '';
}

export async function extractDocument(filePath, mimetype, originalName) {
  const ext = path.extname(originalName).toLowerCase().slice(1);
  let textContent = null;

  try {
    if (mimetype === 'application/pdf') {
      textContent = await extractPdfText(filePath);
    } else if (
      mimetype.includes('wordprocessingml') ||
      mimetype === 'application/msword'
    ) {
      textContent = await extractWordText(filePath);
    } else if (mimetype.startsWith('text/')) {
      textContent = readFileSync(filePath, 'utf8').trim();
    } else if (mimetype.startsWith('image/')) {
      textContent = await ocrImage(filePath);
    } else {
      return {
        extracted_text: null,
        ai_summary: `Extraction automatique non disponible pour ce type de fichier (${ext.toUpperCase()}).`,
        ai_entities: '[]',
        ai_key_data: '{}',
        status: 'unsupported'
      };
    }

    console.log(`[Extraction] ${originalName} → ${textContent?.length ?? 0} caractères extraits`);
    const entities = extractEntities(textContent);
    return {
      extracted_text: textContent,
      ai_summary: textContent || '',
      ai_entities: JSON.stringify(entities),
      ai_key_data: JSON.stringify({
        dates: entities.dates,
        noms: entities.noms,
        prenoms: entities.prenoms,
        entreprises: entities.entreprises
      }),
      status: 'done'
    };
  } catch (err) {
    console.error('[Extraction]', err.message);
    return {
      extracted_text: textContent,
      ai_summary: `Erreur lors de l'extraction : ${err.message}`,
      ai_entities: '[]',
      ai_key_data: '{}',
      status: 'error'
    };
  }
}
