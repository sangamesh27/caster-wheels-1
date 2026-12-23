import { useEffect, useState } from 'react';
import { getCategory } from '@/data/categories';
import RfqForm, { emptyBuyer, type BuyerFields } from './RfqForm';

const SUBJECTS: Record<string, string> = {
  catalogue: 'Please send me the product catalogue (PDF).',
  oem: 'OEM / custom manufacturing requirement: ',
  bulk: 'Bulk quote required. Sizes and quantities: ',
};

/** /contact form. ?subject=bulk&category=<slug> pre-fills the requirement. */
export default function ContactForm() {
  const [buyer, setBuyer] = useState<BuyerFields>(emptyBuyer);
  const [subject, setSubject] = useState<string | undefined>();
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const s = p.get('subject') ?? '';
    if (!Object.hasOwn(SUBJECTS, s)) return;
    const category = getCategory(p.get('category') ?? '');
    setSubject(s);
    setBuyer((b) => ({ ...b, notes: category ? `${category.title}\n${SUBJECTS[s]}` : SUBJECTS[s] }));
  }, []);
  return <RfqForm type="inquiry" buyer={buyer} setBuyer={setBuyer} subject={subject} />;
}
