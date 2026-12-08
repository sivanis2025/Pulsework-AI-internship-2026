
const pdfParse = require('pdf-parse')
const mammoth = require('mammoth')
const path = require('path')

// Extract readable text from uploaded documents
const extractDocumentText = async (file) => {
  try {
    if (!file || !file.buffer) {
      throw new Error('No document was provided')
    }

    const extension = path.extname(file.originalname).toLowerCase()

    let extractedText = ''

    // Extract text from PDF
    if (extension === '.pdf') {
      const pdfData = await pdfParse(file.buffer)
      extractedText = pdfData.text
    }

    // Extract text from DOCX
    else if (extension === '.docx') {
      const result = await mammoth.extractRawText({
        buffer: file.buffer,
      })

      extractedText = result.value
    }

    // Extract text from TXT
    else if (extension === '.txt') {
      extractedText = file.buffer.toString('utf-8')
    }

    else {
      throw new Error(
        'Currently, only PDF, DOCX, and TXT documents can be read'
      )
    }

    // Remove unnecessary whitespace
    extractedText = extractedText.trim()

    if (!extractedText) {
      throw new Error(
        'No readable text was found in the document'
      )
    }

    // Limit text sent to Gemini
    const maxCharacters = 20000
    const wasTruncated = extractedText.length > maxCharacters

    if (wasTruncated) {
      extractedText = extractedText.substring(0, maxCharacters)
    }

    return {
      text: extractedText,
      wasTruncated,
    }

  } catch (error) {
    console.error('Document extraction error:', error.message)
    throw error
  }
}

module.exports = {
  extractDocumentText,
}
