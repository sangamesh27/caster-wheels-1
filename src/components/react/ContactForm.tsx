import { useEffect, useState } from 'react';
import RfqForm, { emptyBuyer, type BuyerFields } from './RfqForm';

const SUBJECTS: Record<string, string> = {
  catalogue: 'Please send me the product catalogue (PDF).',
  recommendation: 'I need a caster recommendation. Load per trolley: __ kg, floor type: __, mounting: __.',
  oem: 'OEM / custom manufacturing enquiry.',
};

export default function ContactForm() {
  const [buyer, setBuyer] = useState<BuyerFields>(emptyBuyer);
  const [subject, setSubject] = useState<string | undefined>();
  useEffect(() => {
    const s = new URLSearchParams(location.search).get('subject') ?? '';
    if (SUBJECTS[s]) {
      setSubject(s);
      setBuyer((b) => ({ ...b, notes: SUBJECTS[s] }));
    }
  }, []);
  return <RfqForm kind="inquiry" buyer={buyer} setBuyer={setBuyer} subject={subject} />;
}
