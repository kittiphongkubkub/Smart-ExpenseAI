const Tesseract = require('tesseract.js');

async function processReceipt(imagePath) {
    try {
        console.log('Starting OCR processing...');

        // Perform OCR with Thai + English language support
        const { data: { text } } = await Tesseract.recognize(
            imagePath,
            'tha+eng', // Thai and English
            {
                logger: m => console.log(m) // Log progress
            }
        );

        console.log('OCR completed. Extracted text:', text);

        // Parse the extracted text
        const parsed = parseReceiptText(text);

        return {
            success: true,
            rawText: text,
            parsed: parsed
        };
    } catch (error) {
        console.error('OCR Error:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

function parseReceiptText(text) {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);

    let amount = null;
    let date = null;
    let merchant = null;

    // Find total amount (look for common patterns)
    const amountPatterns = [
        /total[:\s]*฿?\s*([\d,]+\.?\d*)/i,
        /รวม[:\s]*฿?\s*([\d,]+\.?\d*)/i,
        /ยอดรวม[:\s]*฿?\s*([\d,]+\.?\d*)/i,
        /฿\s*([\d,]+\.?\d*)/,
        /([\d,]+\.?\d*)\s*บาท/,
        /([\d,]+\.\d{2})/  // Any number with 2 decimal places
    ];

    for (const line of lines) {
        for (const pattern of amountPatterns) {
            const match = line.match(pattern);
            if (match) {
                const value = parseFloat(match[1].replace(/,/g, ''));
                if (!isNaN(value) && value > 0) {
                    amount = value;
                    break;
                }
            }
        }
        if (amount) break;
    }

    // Find date
    const datePatterns = [
        /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/,  // DD/MM/YYYY or DD-MM-YYYY
        /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/     // YYYY/MM/DD
    ];

    for (const line of lines) {
        for (const pattern of datePatterns) {
            const match = line.match(pattern);
            if (match) {
                date = line;
                break;
            }
        }
        if (date) break;
    }

    // Merchant name is typically at the top
    merchant = lines[0] || '';

    return {
        amount: amount,
        date: date,
        merchant: merchant,
        confidence: amount ? 'medium' : 'low'
    };
}

module.exports = {
    processReceipt
};
