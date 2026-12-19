export interface ParsedCnDigitalInvoice {
  invoiceNumber: string;
  issueDate: string;
  buyerName: string;
  sellerName: string;
  amountExTaxFen: number;
  taxAmountFen: number;
  totalAmountFen: number;
}

function extractXmlTag(xml: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = re.exec(xml);
  return m?.[1]?.trim() ?? '';
}

function yuanToFen(raw: string): number {
  const cleaned = String(raw || '0').replace(/[,¥￥\s]/g, '');
  const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(cleaned);
  if (!match) return 0;
  const sign = match[1] === '-' ? -1n : 1n;
  const intPart = BigInt(match[2] ?? '0');
  const fracRaw = match[3] ?? '';
  const fracTwo = BigInt(fracRaw.slice(0, 2).padEnd(2, '0'));
  const roundUp = fracRaw.length > 2 && Number(fracRaw[2]) >= 5 ? 1n : 0n;
  return Number(sign * (intPart * 100n + fracTwo + roundUp));
}

/**
 * Local zero-network parser for China digital invoice (数电票) XML payloads.
 */
export function parseCnDigitalInvoiceXml(xml: string): ParsedCnDigitalInvoice {
  return {
    invoiceNumber: extractXmlTag(xml, 'InvoiceNumber') || extractXmlTag(xml, 'Fphm'),
    issueDate: extractXmlTag(xml, 'IssueTime') || extractXmlTag(xml, 'Kprq'),
    buyerName: extractXmlTag(xml, 'BuyerName') || extractXmlTag(xml, 'GmfMc'),
    sellerName: extractXmlTag(xml, 'SellerName') || extractXmlTag(xml, 'XsfMc'),
    amountExTaxFen: yuanToFen(extractXmlTag(xml, 'TotalAmWithoutTax') || extractXmlTag(xml, 'Hjje')),
    taxAmountFen: yuanToFen(extractXmlTag(xml, 'TotalTaxAm') || extractXmlTag(xml, 'Hjse')),
    totalAmountFen: yuanToFen(extractXmlTag(xml, 'TotalTax-includedAmount') || extractXmlTag(xml, 'Jshj')),
  };
}

/**
 * Deterministic invoice ledger check: verifies `amountExTax + taxAmount === totalAmount`
 * in integer fen and flags duplicate invoice numbers.
 */
export function verifyInvoiceArithmeticAndDedup(invoices: readonly ParsedCnDigitalInvoice[]): {
  ok: boolean;
  duplicates: string[];
  arithmeticMismatches: Array<{ invoiceNumber: string; expectedFen: number; actualFen: number }>;
} {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  const arithmeticMismatches: Array<{ invoiceNumber: string; expectedFen: number; actualFen: number }> = [];

  for (const inv of invoices) {
    if (inv.invoiceNumber) {
      if (seen.has(inv.invoiceNumber)) {
        duplicates.push(inv.invoiceNumber);
      } else {
        seen.add(inv.invoiceNumber);
      }
    }
    const expectedFen = inv.amountExTaxFen + inv.taxAmountFen;
    if (expectedFen !== inv.totalAmountFen) {
      arithmeticMismatches.push({
        invoiceNumber: inv.invoiceNumber,
        expectedFen,
        actualFen: inv.totalAmountFen,
      });
    }
  }

  return {
    ok: duplicates.length === 0 && arithmeticMismatches.length === 0,
    duplicates,
    arithmeticMismatches,
  };
}
