import fs from 'fs/promises'
import { PDFParse, VerbosityLevel } from 'pdf-parse'

export async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    const dataBuffer = await fs.readFile(filePath)
    // Convert Buffer to Uint8Array
    const uint8Array = new Uint8Array(dataBuffer)
    // @ts-ignore - PDFParse types
    const parser = new PDFParse(uint8Array, { verbosity: VerbosityLevel.ERRORS })
    await parser.load()
    const result = await parser.getText()

    // getText() returns an object with pages array, concatenate all page texts
    if (result && result.pages && Array.isArray(result.pages)) {
      return result.pages.map((page: any) => page.text).join('\n\n')
    }

    // Fallback if structure is different
    return String(result)
  } catch (error) {
    console.error('PDF extraction error:', error)
    throw new Error('Failed to extract text from PDF')
  }
}
