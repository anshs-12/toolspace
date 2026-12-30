import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'GST invoice generator',
  lede: 'Make a GST tax invoice in your browser: CGST and SGST inside your state, IGST across states, HSN/SAC, amount in words, print or save as PDF. No sign-up, and your business details are never uploaded.',
  steps: [
    { title: 'Your details', body: 'Business name, GSTIN and state. The state fills itself from the first two digits of your GSTIN, and your details are remembered in this browser for next month.' },
    { title: 'Buyer and place of supply', body: 'The place of supply decides the tax split: same state as you means CGST + SGST, a different state means IGST.' },
    { title: 'Items and print', body: 'Add lines with HSN/SAC, quantity, rate and GST slab. Tick "rate includes GST" for tax-inclusive prices. Then print or save as PDF.' },
  ],
  faq: [
    { q: 'CGST and SGST, or IGST?', a: 'If the place of supply is your own state, the tax splits half CGST (Centre) and half SGST (State). If it is another state, the whole tax is IGST. The total tax is the same either way; only the head changes.' },
    { q: 'What must a GST tax invoice show?', a: 'Under Rule 46: supplier name, address and GSTIN, invoice number and date, buyer details, place of supply, HSN/SAC, taxable value, tax rate and amount, and signature. This generator covers those fields; add your address and signature on the printed copy if you need them.' },
    { q: 'Is this an e-invoice with IRN?', a: 'No. E-invoicing with an Invoice Reference Number applies above the turnover threshold (₹5 crore) and goes through the government portal. Below that, a regular tax invoice like this one is what you issue.' },
    { q: 'Can I use it if I am not GST-registered?', a: 'You can make a plain bill of supply, but do not charge GST or show a GSTIN you do not have. Set the GST rate to 0% and check with your CA what your registration status requires.' },
    { q: 'Is my business data stored anywhere?', a: 'Your seller details are remembered in this browser only, so next month\u2019s invoice is faster. Nothing is uploaded or sent to a server. Clear the fields any time.' },
    { q: 'GST बिल कैसे बनाएं?', a: 'अपना नाम, GSTIN और राज्य डालें, फिर buyer और place of supply चुनें। एक ही राज्य में CGST + SGST लगेगा, दूसरे राज्य में IGST। Items डालकर Print / PDF सेव करें।' },
  ],
  example: {
    intro: 'A Maharashtra studio billing a Karnataka client ₹50,000 at 18% GST.',
    inputLabel: 'invoice',
    input: 'Website design services, HSN 9983\n1 x ₹50,000, GST 18%\nPlace of supply: Karnataka',
    outputLabel: 'totals',
    output: 'Taxable: ₹50,000.00\nIGST: ₹9,000.00\nGrand total: ₹59,000.00\nFifty Nine Thousand Rupees Only',
    note: 'Same-state billing would split the ₹9,000 into CGST ₹4,500 + SGST ₹4,500 instead.',
  },
  mistakes: [
    { title: 'Charging CGST/SGST on an inter-state sale', body: 'The split follows the place of supply, not where you sit. Wrong head means the buyer cannot claim credit cleanly and you file corrections later.' },
    { title: 'Reusing invoice numbers', body: 'Invoice numbers must be unique for the financial year. Keep a running series and do not restart it mid-year.' },
    { title: 'Treating this as tax advice', body: 'Rates, HSN codes and place-of-supply rules have exceptions. This tool does the arithmetic; your CA decides the treatment.' },
  ],
  related: ['startup-metrics', 'word-counter', 'qr-code', 'mask-aadhaar'],
};

export default content;
