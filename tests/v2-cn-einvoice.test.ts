import { describe, expect, it } from 'vitest';
import {
  parseCnDigitalInvoiceXml,
  verifyInvoiceArithmeticAndDedup,
} from '../src/v2-cn-einvoice.js';

describe('dsh-invoice-ledger v2 China digital invoice XML and arithmetic check', () => {
  it('parses 数电票 XML fields and verifies subtotal + tax == total and duplicates', () => {
    const xml1 = `<EInvoice><Fphm>263120000001</Fphm><Kprq>2026-12-01</Kprq><GmfMc>甲公司</GmfMc><XsfMc>乙公司</XsfMc><Hjje>1000.00</Hjje><Hjse>60.00</Hjse><Jshj>1060.00</Jshj></EInvoice>`;
    const xml2 = `<EInvoice><Fphm>263120000001</Fphm><Hjje>1000.00</Hjje><Hjse>60.00</Hjse><Jshj>1050.00</Jshj></EInvoice>`;

    const inv1 = parseCnDigitalInvoiceXml(xml1);
    const inv2 = parseCnDigitalInvoiceXml(xml2);
    expect(inv1.totalAmountFen).toBe(106000);

    const check = verifyInvoiceArithmeticAndDedup([inv1, inv2]);
    expect(check.ok).toBe(false);
    expect(check.duplicates).toEqual(['263120000001']);
    expect(check.arithmeticMismatches).toHaveLength(1);
  });
});
