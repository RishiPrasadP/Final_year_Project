import type { LegalArticleRecord } from '@/types';

export interface FundamentalRight {
  article: string;
  category: string;
  title: string;
  summary: string;
  keyProtection: string;
  remedy: string;
}

export const FUNDAMENTAL_RIGHTS: FundamentalRight[] = [
  {
    article: 'Article 14',
    category: 'Right to Equality',
    title: 'Equality Before Law',
    summary:
      'The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India.',
    keyProtection: 'Applies to all persons (citizens and non-citizens), prohibiting arbitrary state action.',
    remedy: 'Writ petition under Article 32 (Supreme Court) or Article 226 (High Court).',
  },
  {
    article: 'Article 19',
    category: 'Right to Freedom',
    title: 'Six Fundamental Freedoms',
    summary:
      'Protects freedom of speech and expression, peaceful assembly, forming associations, free movement, residence, and profession subject to reasonable restrictions.',
    keyProtection: 'Guaranteed to Indian citizens under Article 19(1)(a)–(g).',
    remedy: 'Constitutional writ challenge against disproportionate state restrictions.',
  },
  {
    article: 'Article 21',
    category: 'Right to Freedom',
    title: 'Protection of Life and Personal Liberty',
    summary:
      'No person shall be deprived of his life or personal liberty except according to procedure established by law.',
    keyProtection: 'Includes right to privacy (Puttaswamy), speedy trial, legal aid, dignity, and clean environment.',
    remedy: 'Habeas Corpus / Mandamus writs under Articles 32 & 226.',
  },
  {
    article: 'Article 22',
    category: 'Right to Freedom',
    title: 'Protection Against Arrest and Detention',
    summary:
      'Mandates informing grounds of arrest, right to consult and be defended by a legal practitioner, and production before a Magistrate within 24 hours.',
    keyProtection: 'Aligned with BNSS 2023 arrest safeguards and bail notice norms.',
    remedy: 'Bail application, Magistrate review, or Habeas Corpus writ.',
  },
  {
    article: 'Article 32',
    category: 'Constitutional Remedies',
    title: 'Right to Constitutional Remedies',
    summary:
      'Empowers citizens to move the Supreme Court directly for enforcement of Fundamental Rights through Habeas Corpus, Mandamus, Prohibition, Quo Warranto, and Certiorari.',
    keyProtection: 'Described by Dr. B.R. Ambedkar as the heart and soul of the Constitution.',
    remedy: 'Direct Supreme Court writ petition; High Courts hold parallel power under Article 226.',
  },
  {
    article: 'Article 39A',
    category: 'Directive Principle & Legal Aid',
    title: 'Equal Justice and Free Legal Aid',
    summary:
      'Directs the State to ensure that opportunities for securing justice are not denied to any citizen by reason of economic or other disabilities.',
    keyProtection: 'Implemented via Legal Services Authorities Act, 1987 & NALSA (Helpline 15100).',
    remedy: 'Apply to District/State Legal Services Authority (DLSA/SLSA) for free advocate.',
  },
];

export const CURATED_STATUTES: LegalArticleRecord[] = [
  {
    id: 'ref_bns_103',
    code: 'BNS',
    section_number: 'Section 103',
    title: 'Punishment for Murder (Replaces IPC 302)',
    summary:
      'Prescribes death or life imprisonment and fine for murder, and introduces specific liability under Sec 103(2) for mob lynching by a group of five or more persons.',
    full_text:
      'BNS Section 103(1): Whoever commits murder shall be punished with death or imprisonment for life, and shall also be liable to fine. Section 103(2): When a group of five or more persons acting in concert commits murder on the ground of race, caste or community, sex, place of birth, language, personal belief or any other similar ground, each member of such group shall be punished with death or with imprisonment for life, and shall also be liable to fine.',
    key_changes: 'Explicit statutory recognition of mob lynching with parity of punishment.',
    category: 'Criminal Law',
  },
  {
    id: 'ref_bnss_173',
    code: 'BNSS',
    section_number: 'Section 173',
    title: 'Information in Cognizable Cases & Zero FIR (Replaces CrPC 154)',
    summary:
      'Enables Zero FIR registration irrespective of territorial jurisdiction and recognizes electronic e-FIR communication signed within three days.',
    full_text:
      'BNSS Section 173(1): Every information relating to the commission of a cognizable offence, irrespective of the area where the offence is committed, may be given orally or by electronic communication to an officer in charge of a police station. Electronic information shall be taken on record on being signed within three days by the person giving it.',
    key_changes: 'Statutory Zero FIR mandate and formal electronic complaint (e-FIR) intake.',
    category: 'Criminal Procedure',
  },
  {
    id: 'ref_bsa_63',
    code: 'BSA',
    section_number: 'Section 63',
    title: 'Admissibility of Electronic Records (Replaces IEA 65B)',
    summary:
      'Governs admissibility of digital documents, server logs, emails, CCTV, and mobile captures accompanied by a standardized certificate and hash value.',
    full_text:
      'BSA Section 63: Any information contained in an electronic record which is printed on paper, stored, recorded or copied in optical or magnetic media or semiconductor memory produced by a computer or any communication device shall be deemed to be also a document, subject to conditions and certification in the Schedule.',
    key_changes: 'Expands scope to semiconductor memory and communication devices with standardized Schedule hash certificate.',
    category: 'Evidence Law',
  },
  {
    id: 'ref_bns_318',
    code: 'BNS',
    section_number: 'Section 318',
    title: 'Cheating & Cyber Financial Fraud (Replaces IPC 415/420)',
    summary:
      'Defines cheating by deception for dishonest inducement, delivery of property, or alteration of valuable security, widely invoked in digital payment fraud.',
    full_text:
      'BNS Section 318: Whoever, by deceiving any person, fraudulently or dishonestly induces the person so deceived to deliver any property to any person, or to consent that any person shall retain any property, commits cheating.',
    key_changes: 'Consolidated structure covering aggravated cheating up to 7 years imprisonment.',
    category: 'Criminal & Cyber Law',
  },
];

export interface DownloadableTemplate {
  id: string;
  title: string;
  act: string;
  description: string;
  filename: string;
  content: string;
}

export const DOWNLOADABLE_TEMPLATES: DownloadableTemplate[] = [
  {
    id: 'tpl_rti',
    title: 'RTI Application Format (Section 6(1))',
    act: 'Right to Information Act, 2005',
    description: 'Standard application addressed to the Central/State Public Information Officer (PIO) requesting public records.',
    filename: 'NyayaSetu_RTI_Application_Template.txt',
    content: `APPLICATION FOR INFORMATION UNDER SECTION 6(1) OF THE RIGHT TO INFORMATION ACT, 2005

To,
The Public Information Officer (PIO),
[Name of Public Authority / Department]
[Office Address]

Subject: Request for Information under RTI Act, 2005

1. Name of Applicant: [Full Name]
2. Address & Contact: [Postal Address / Email / Mobile]
3. Particulars of Information Required:
   (a) Department / Subject Matter: [Specify]
   (b) Period to which information relates: [DD/MM/YYYY to DD/MM/YYYY]
   (c) Specific Questions / Records Requested:
       1. [Question 1]
       2. [Question 2]
4. Application Fee Details: Rs. 10/- paid via [IPO / DD / Online Receipt No.]
5. BPL Exemption (if applicable): [Yes/No - attach certificate]

Declaration: I state that the information sought does not fall within the restrictions contained in Section 8 and 9 of the Act and to the best of my knowledge pertains to your office.

Place: [City]
Date: [DD/MM/YYYY]
Signature of Applicant`,
  },
  {
    id: 'tpl_bsa63',
    title: 'BSA Section 63 Electronic Evidence Certificate',
    act: 'Bharatiya Sakshya Adhiniyam, 2023',
    description: 'Schedule certificate format for authenticating electronic records (PDFs, screenshots, emails, CCTV) with SHA-256 hash.',
    filename: 'NyayaSetu_BSA_Section_63_Certificate.txt',
    content: `CERTIFICATE UNDER SECTION 63(4) OF THE BHARATIYA SAKSHYA ADHINIYAM, 2023

PART A (To be filled by the Party producing the electronic record)
I, [Full Name], S/o or D/o [Parent Name], aged [Age] years, residing at [Address], do hereby solemnly affirm and state:
1. That I have produced electronic record(s) described below before [Court / Authority Name] in Case No. [Docket Number]:
   - File / Record Name: [File Title]
   - Device / Source System: [Make, Model, Serial No. or Server URL]
   - SHA-256 Hash Value: [64-character SHA-256 digest]
2. That the computer/communication device was operating properly during the material period and the electronic record was regularly fed/stored in the ordinary course of activities.
3. That the contents of the printout/electronic copy are identical to the original electronic record.

PART B (To be filled by an Expert, where applicable)
Verified hash algorithm (SHA-256) and extraction integrity on [Date].

Signature of Declarant
Place: [City]
Date: [DD/MM/YYYY]`,
  },
  {
    id: 'tpl_efir',
    title: 'BNSS Section 173 e-Complaint / Zero FIR Checklist',
    act: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
    description: 'Citizen preparation guide for lodging cognizable offence reports and signing e-FIR within the 3-day statutory window.',
    filename: 'NyayaSetu_BNSS_173_ZeroFIR_Checklist.txt',
    content: `NYAYASETU CITIZEN CHECKLIST — BNSS SECTION 173 (ZERO FIR & E-COMPLAINT)

1. Zero FIR Right: Any police station must record information of a cognizable offence regardless of where the incident occurred.
2. Electronic Reporting: Information sent electronically must be signed by the complainant within 3 days to be formally taken on record.
3. Essential Details to Prepare:
   - Exact date, time, and location of occurrence
   - Chronological sequence of facts
   - Identity / description of accused (if known)
   - Contact details of witnesses
   - Supporting electronic or physical evidence (retain SHA-256 hash via NyayaSetu Document Vault)
4. Free Copy Right: Under BNSS Section 173(2), the informant is entitled to a free copy of the recorded FIR forthwith.
5. Emergency Helplines: Police (112), Cyber Fraud (1930), NALSA Legal Aid (15100).`,
  },
  {
    id: 'tpl_consumer',
    title: 'Consumer Grievance Legal Notice Format',
    act: 'Consumer Protection Act, 2019',
    description: 'Pre-litigation notice format demanding refund, replacement, or deficiency compensation within 15 days.',
    filename: 'NyayaSetu_Consumer_Notice_Template.txt',
    content: `LEGAL NOTICE FOR DEFICIENCY IN SERVICE / DEFECTIVE GOODS
(Under the Consumer Protection Act, 2019)

Date: [DD/MM/YYYY]
To,
[Name of Seller / Service Provider]
[Registered Office Address]

Subject: Notice regarding defective goods / deficiency in service — Invoice No. [Invoice No.]

Sir/Madam,
1. That on [Purchase Date], I purchased/availed [Product/Service Description] for consideration of Rs. [Amount] vide Invoice/Transaction ID [ID].
2. That the said product/service suffered from [describe defect/deficiency] on [Date].
3. Despite repeated complaints dated [Dates], you failed to rectify the grievance, amounting to deficiency in service and unfair trade practice under the Consumer Protection Act, 2019.
4. You are hereby called upon to [refund Rs. ___ / replace the product / pay compensation of Rs. ___] within 15 days of receipt of this notice, failing which I shall initiate proceedings before the District Consumer Disputes Redressal Commission.

Yours faithfully,
[Complainant Name & Contact]`,
  },
];
