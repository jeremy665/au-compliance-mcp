// Pure deterministic Australian AI Laws & Regulation Applicability Mapper (verified 17 December 2026).
// Zero network calls, zero paid APIs, zero dollar/AUD figures, zero em dashes, zero embedded backlinks in exports.
// Operational engineering readiness guide only (not legal advice).

export const AI_LAWS_VERIFIED_DATE = '2026-12-17';

export const LAW_TURNOVER_TIERS = {
  over_threshold: {
    id: 'over_threshold',
    label: 'Above the Privacy Act s 6D small-business turnover threshold (APP entity)',
    shortLabel: 'APP entity (>s 6D)',
    isAppEntity: true,
    summary: 'Bound by the Privacy Act 1988 (Cth) and Australian Privacy Principles where statutory triggers are met.',
  },
  small_carveout: {
    id: 'small_carveout',
    label: 'At or below s 6D threshold, WITH confirmed exception (health service holding health info, data trader, Cth contractor, related to a non-small business, opted-in, or s 6E(1A) AML/CTF acts)',
    shortLabel: 'Small + carve-out (APP entity)',
    isAppEntity: true,
    summary: 'Where a Privacy Act s 6D or s 6E carve-out applies (note: AML/CTF s 6E(1A) coverage is activity-specific to designated services), APP obligations apply to covered acts and practices.',
  },
  small_exempt: {
    id: 'small_exempt',
    label: 'At or below s 6D threshold, general private business with NO confirmed s 6D/6E exception',
    shortLabel: 'Small business (s 6D exempt)',
    isAppEntity: false,
    summary: 'As at 17 December 2026, the s 6D small-business exemption remains active law where no carve-out applies, though ACL / ASIC Act, applicable Fair Work / state laws and record-specific TFN and credit-reporting rules still apply.',
  },
};

export const LAW_SECTORS = {
  general_commercial: {
    id: 'general_commercial',
    label: 'Wholesale, distribution, retail, trades, manufacturing or general B2B',
    shortLabel: 'Commercial / B2B',
  },
  financial_apra: {
    id: 'financial_apra',
    label: 'APRA-regulated entity (ADI / bank, APRA-regulated insurer or RSE superannuation licensee)',
    shortLabel: 'APRA-regulated entity',
  },
  afsl_accounting_legal: {
    id: 'afsl_accounting_legal',
    label: 'AFSL advisory, mortgage broking, accounting or legal practice',
    shortLabel: 'AFSL / Accounting / Legal',
  },
  healthcare_ndis: {
    id: 'healthcare_ndis',
    label: 'Private clinic, allied health, digital health or NDIS provider',
    shortLabel: 'Health / NDIS',
  },
  education_public: {
    id: 'education_public',
    label: 'Education, TAFE/RTO, university or Commonwealth/state supplier',
    shortLabel: 'Education / Gov Supplier',
  },
};

export const LAW_DECISION_USES = {
  drafting_internal: {
    id: 'drafting_internal',
    label: 'Internal drafting, search and summaries only (no significant automated decisions about people)',
    shortLabel: 'Drafting only',
  },
  assisting_decisions: {
    id: 'assisting_decisions',
    label: 'AI uses an individual’s personal info to substantially and directly assist decisions reasonably expected to significantly affect their rights or interests',
    shortLabel: 'Substantially assisting ADM',
  },
  solely_automated: {
    id: 'solely_automated',
    label: 'Computer program uses an individual’s personal info to make decisions reasonably expected to significantly affect their rights or interests',
    shortLabel: 'Solely automated ADM',
  },
};

export const LAW_PHONE_MODES = {
  none: {
    id: 'none',
    label: 'No AI voice agent or automated call recording',
    shortLabel: 'No voice AI',
  },
  single_state: {
    id: 'single_state',
    label: 'AI receptionist or call recording in one Australian state or territory',
    shortLabel: 'Single-state voice',
  },
  national_calls: {
    id: 'national_calls',
    label: 'AI receptionist or call recording across multiple Australian states/territories',
    shortLabel: 'National voice AI',
  },
};

export const LAW_OVERSEAS_MODES = {
  au_effective_control: {
    id: 'au_effective_control',
    label: 'Processed in Australia or strictly under our organisation’s effective contractual control (OAIC Chapter 8 use, no overseas disclosure)',
    shortLabel: 'AU / effective control',
  },
  overseas_commercial: {
    id: 'overseas_commercial',
    label: 'Personal information disclosed outside our effective control to overseas commercial AI providers (zero-training terms)',
    shortLabel: 'Overseas commercial API',
  },
  consumer_uncontrolled: {
    id: 'consumer_uncontrolled',
    label: 'Staff currently use personal or consumer AI chat accounts without central workspace controls',
    shortLabel: 'Uncontrolled consumer AI',
  },
};

export const LAW_WORKPLACE_MODES = {
  none: {
    id: 'none',
    label: 'No AI hiring, rostering, employee monitoring or clinical scribe tools',
    shortLabel: 'Standard office use',
  },
  rostering_monitoring: {
    id: 'rostering_monitoring',
    label: 'AI used in recruitment screening, rostering, workload allocation or employee monitoring',
    shortLabel: 'HR / rostering / monitoring',
  },
  clinical_scribe_cdss: {
    id: 'clinical_scribe_cdss',
    label: 'Clinical AI scribe, patient triage, risk scoring or diagnostic/treatment support software',
    shortLabel: 'Clinical scribe / CDSS',
  },
};

export const AU_AI_LAWS_STATIC_TABLE = [
  {
    id: 'national_ai_plan',
    regime: 'National AI Plan, Australian AI Safety Institute (AISI) & Essential AI Practices',
    regulator: 'Dept. of Industry, Science & Resources (DISR) / National AI Centre',
    statusDate: 'Active policy (Essential AI Practices replaced Voluntary AI Safety Standard; Nov 2026 standards legislation remains a proposal as at Dec 2026)',
    scope: 'All Australian organisations',
    obligation: 'Australia regulates AI primarily through existing technology-neutral laws enforced by domain regulators, backed by AISI technical testing and the National AI Centre’s Essential AI Practices.',
  },
  {
    id: 'privacy_app17',
    regime: 'Privacy Act 1988 (Cth) - APP 1.7 to 1.9 (POLA Act 2024)',
    regulator: 'OAIC',
    statusDate: 'Commenced 10 December 2026',
    scope: 'APP entities (above s 6D threshold or covered by s 6D/6E exceptions, incl. activity-specific s 6E(1A) AML/CTF acts)',
    obligation: 'Public Privacy Policy must disclose APP 1.8(a)-(c) details where a computer program uses an individual’s personal information to make, or substantially and directly assist, a decision reasonably expected to significantly affect that individual’s rights or interests.',
  },
  {
    id: 'privacy_app8_ndb',
    regime: 'Privacy Act 1988 (Cth) - APP 8, APP 1.4(g) & Part IIIC (NDB)',
    regulator: 'OAIC',
    statusDate: 'Active law',
    scope: 'APP entities (plus record-specific TFN and credit-reporting rules for small businesses)',
    obligation: 'Apply OAIC Chapter 8 effective-control vs overseas disclosure analysis before sending personal info offshore, take reasonable APP 8 steps (or confirm APP 8.2), list likely overseas countries where practicable under APP 1.4(g), and assess/notify eligible data breaches to OAIC and affected individuals under Part IIIC.',
  },
  {
    id: 'acl_asic',
    regime: 'Australian Consumer Law (CCA 2010 Sch 2, s 18) & ASIC Act 2001 (Cth) s 12DA',
    regulator: 'ACCC / State Fair Trading (general) & ASIC (financial services)',
    statusDate: 'Active law (zero general small-business exemption)',
    scope: 'All AU businesses in trade or commerce (CCA s 131A(2)(a) routes financial services to ASIC Act s 12DA)',
    obligation: 'Prohibits conduct in trade or commerce that is misleading or deceptive, or likely to mislead or deceive, across AI chatbots, quotes, representations or financial-services disclosures (isolated clerical errors alone do not automatically establish liability, but unverified customer-facing AI claims create direct risk).',
  },
  {
    id: 'fair_work',
    regime: 'Fair Work Act 2009 (Cth), Industrial Instruments & State Workplace Surveillance Acts',
    regulator: 'Fair Work Commission / Fair Work Ombudsman / State bodies',
    statusDate: 'Active law (NSW Workplace Surveillance Act 2005, ACT Workplace Privacy Act 2011)',
    scope: 'Employers where applicable awards/EAs, major change triggers or workplace surveillance apply',
    obligation: 'Check whether an applicable Modern Award or Enterprise Agreement requires consultation before major workplace changes likely to have significant effects, OR separately before proposed changes to regular rosters or ordinary hours of work; check state workplace surveillance notice statutes where actual employee monitoring occurs, and prevent unlawful adverse action.',
  },
  {
    id: 'call_recording',
    regime: 'TIA Act 1979 (Cth) + 8 State/Territory Surveillance & Listening Devices Acts',
    regulator: 'Federal / State Attorneys-General & ACMA',
    statusDate: 'Active law',
    scope: 'Organisations intercepting, recording or using AI voice agents on phone calls',
    obligation: 'Distinguish federal live telecommunications interception (TIA Act ss 6-7) from state participant-recording and disclosure laws (note narrow statutory exceptions exist in NSW s 7, ACT s 4 and TAS s 5). As a conservative national operational control, play upfront AI + recording disclosure, honour opt-outs and direct emergencies straight to Triple Zero (000).',
  },
  {
    id: 'apra_cps230',
    regime: 'APRA Prudential Standard CPS 230 & CPS 234',
    regulator: 'APRA',
    statusDate: 'CPS 230 commenced 1 July 2025 (targeted amendments effective 1 July 2026)',
    scope: 'APRA-regulated banks, insurers and RSE licensees (distinct from unregulated suppliers)',
    obligation: 'Apply the CPS 230 materiality test to register material service providers supporting critical operations or material operational risk, manage relevant fourth-party risks separately, and set disruption tolerance limits and tested business continuity plans on critical operations.',
  },
  {
    id: 'tga_samd',
    regime: 'Therapeutic Goods Act 1989 (Cth) - TGA SaMD & CDSS Exemption (Sch 4 Pt 2 item 2.15)',
    regulator: 'TGA (supported by ACSQHC clinical guidance)',
    statusDate: 'Active law (TGA 10 Nov 2026 CDSS & digital scribe guidance)',
    scope: 'Clinics and suppliers deploying clinical AI scribes or decision-support software',
    obligation: 'Pure administrative transcription/formatting is generally not a medical device. Where an AI scribe suggests diagnoses, treatments or triage, assess all five CDSS exemption criteria under Schedule 4 Part 2 item 2.15 (Example 5 in TGA guidance can qualify as exempt CDSS) before assuming ARTG inclusion is required; developer disclaimers alone never override actual software functionality.',
  },
  {
    id: 'sector_codes',
    regime: 'Sector Registration, Privilege & Public-Sector Assurance Frameworks',
    regulator: 'ASIC, TPB, APESB, State Legal Boards, DTA, TEQSA / ASQA',
    statusDate: 'Active registration, professional and procurement frameworks (DTA Policy v2.1)',
    scope: 'Applies strictly according to actual registration, entity type or government contract',
    obligation: 'Check only the frameworks bound by your registration or contract: legal privilege and Uniform Law for legal practices, APES 110 / TPB duties for registered tax/BAS/accounting practitioners, AFSL duties for licensees, and DTA Policy v2.1 or state privacy acts where mandated for government entities or contracted suppliers.',
  },
];

export const AI_LAWS_PRESETS = [
  {
    id: 'au_sme_ops',
    label: 'AU Mid-Market SME (40 staff)',
    turnoverTier: 'over_threshold',
    sector: 'general_commercial',
    aiDecisionUse: 'assisting_decisions',
    phoneRecording: 'none',
    overseasData: 'overseas_commercial',
    workplaceUse: 'rostering_monitoring',
  },
  {
    id: 'small_trades_voice',
    label: 'Small Trades + AI Receptionist',
    turnoverTier: 'small_exempt',
    sector: 'general_commercial',
    aiDecisionUse: 'drafting_internal',
    phoneRecording: 'national_calls',
    overseasData: 'overseas_commercial',
    workplaceUse: 'none',
  },
  {
    id: 'clinic_ndis',
    label: 'Small Clinic / NDIS + AI Scribe',
    turnoverTier: 'small_carveout',
    sector: 'healthcare_ndis',
    aiDecisionUse: 'assisting_decisions',
    phoneRecording: 'single_state',
    overseasData: 'consumer_uncontrolled',
    workplaceUse: 'clinical_scribe_cdss',
  },
  {
    id: 'apra_finserv',
    label: 'APRA FinServ / Lending',
    turnoverTier: 'over_threshold',
    sector: 'financial_apra',
    aiDecisionUse: 'solely_automated',
    phoneRecording: 'national_calls',
    overseasData: 'au_effective_control',
    workplaceUse: 'none',
  },
];

function statusRank(code) {
  if (code === 'urgent') return 0;
  if (code === 'mandatory') return 1;
  if (code === 'conditional') return 2;
  return 3;
}

/**
 * Deterministic Australian AI legal applicability & engineering readiness mapper.
 */
export function evaluateAuAiLaws(raw = {}) {
  const turnoverTier = Object.prototype.hasOwnProperty.call(LAW_TURNOVER_TIERS, raw.turnoverTier)
    ? raw.turnoverTier
    : 'over_threshold';
  const sector = Object.prototype.hasOwnProperty.call(LAW_SECTORS, raw.sector)
    ? raw.sector
    : 'general_commercial';
  const aiDecisionUse = Object.prototype.hasOwnProperty.call(LAW_DECISION_USES, raw.aiDecisionUse)
    ? raw.aiDecisionUse
    : 'assisting_decisions';
  const phoneRecording = Object.prototype.hasOwnProperty.call(LAW_PHONE_MODES, raw.phoneRecording)
    ? raw.phoneRecording
    : 'none';
  const overseasData = Object.prototype.hasOwnProperty.call(LAW_OVERSEAS_MODES, raw.overseasData)
    ? raw.overseasData
    : 'overseas_commercial';
  const workplaceUse = Object.prototype.hasOwnProperty.call(LAW_WORKPLACE_MODES, raw.workplaceUse)
    ? raw.workplaceUse
    : 'rostering_monitoring';

  const isAppEntity = LAW_TURNOVER_TIERS[turnoverTier].isAppEntity;
  // Private-sector health exception under s 6D(4)(b) requires BOTH providing a health service AND holding qualifying health information;
  // NDIS status alone does not automatically make an entity a health service provider, so flag as a statutory check instead of auto-forcing APP entity.
  const healthCoverageCheck = sector === 'healthcare_ndis' && !isAppEntity;

  const obligations = [];
  const criticalFlags = [];

  if (healthCoverageCheck) {
    criticalFlags.push('Privacy Act s 6D(4)(b) coverage check required: a private small business that provides a health service AND holds qualifying health information is a covered APP entity regardless of turnover. Non-health NDIS support providers below threshold must verify whether any other s 6D/6E exception applies.');
  }
  if (overseasData === 'consumer_uncontrolled') {
    criticalFlags.push(
      isAppEntity
        ? 'Immediate shadow-AI containment needed: personal consumer AI accounts lack admin revocation, audit logs and zero-training terms. If staff enter personal information into overseas consumer tools outside your effective control, APP 8 overseas-disclosure and Part IIIC eligible data breach duties can be triggered.'
        : 'Immediate shadow-AI containment needed: personal consumer AI accounts lack admin controls and zero-training terms. Even where the s 6D small-business exemption applies, entering client confidential material, TFNs or credit records can breach client NDAs, contractual security clauses or record-specific TFN/credit rules.',
    );
  }
  if (sector === 'healthcare_ndis' && workplaceUse === 'clinical_scribe_cdss') {
    criticalFlags.push('TGA SaMD & CDSS exemption check (10 Nov 2026 guidance): verify whether the AI scribe is purely administrative or outputs clinical recommendations, and if clinical, test all five CDSS exemption criteria under Schedule 4 Part 2 item 2.15 before assuming ARTG inclusion is required (vendor disclaimers do not override actual features).');
  }

  // 1. Privacy Act APP 1.7-1.9 (commenced 10 Dec 2026)
  const app17Triggered = isAppEntity && (aiDecisionUse === 'assisting_decisions' || aiDecisionUse === 'solely_automated');
  if (app17Triggered) {
    obligations.push({
      id: 'privacy_app17',
      regime: 'Privacy Act 1988 (Cth) - APP 1.7 to 1.9 (Automated Decision-Making)',
      status: 'urgent',
      statusLabel: 'Active now (commenced 10 Dec 2026)',
      why: aiDecisionUse === 'solely_automated'
        ? 'Covered APP entity using an individual’s personal information in a computer program making decisions reasonably expected to significantly affect their rights or interests.'
        : 'Covered APP entity using an individual’s personal information in a computer program substantially and directly assisting decisions reasonably expected to significantly affect their rights or interests.',
      action: 'Update your public Privacy Policy (APP 1.8(a)-(c)) to state kinds of personal information used, kinds of qualifying decisions and whether programs make or substantially assist them, backed by an internal AI Decision Register.',
    });
  } else if (isAppEntity) {
    obligations.push({
      id: 'privacy_app17',
      regime: 'Privacy Act 1988 (Cth) - APP 1.7 to 1.9 (Automated Decision-Making)',
      status: 'conditional',
      statusLabel: 'Not triggered on current inputs (nil-ADM record advised)',
      why: 'APP 1.7 requires BOTH use of the affected individual’s personal information AND a decision reasonably expected to significantly affect their rights or interests. Pure internal drafting/summarisation generally sits outside APP 1.7.',
      action: 'Keep a dated internal nil-ADM review record and re-check APP 1.7 before enabling AI recruitment screening, dynamic pricing, credit scoring or eligibility workflows.',
    });
  } else {
    obligations.push({
      id: 'privacy_app17',
      regime: 'Privacy Act 1988 (Cth) - APP 1.7 to 1.9 (Automated Decision-Making)',
      status: healthCoverageCheck ? 'conditional' : 'watch',
      statusLabel: healthCoverageCheck ? 'Verify s 6D(4)(b) health exception first' : 'Exempt under s 6D (confirm carve-outs)',
      why: healthCoverageCheck
        ? 'If your organisation provides a health service and holds qualifying health information, s 6D(4)(b) removes the small-business exemption and APP 1.7 applies to qualifying significant decisions.'
        : 'Genuinely exempt small businesses under s 6D are not APP entities as at 17 December 2026 (confirm no s 6D/6E exception applies, including related non-small corporate bodies, data trading, Cth contracts or activity-specific s 6E(1A) AML/CTF acts).',
      action: 'Confirm s 6D/6E exemption boundaries with counsel; keep plain AI transparency notes ready for enterprise or government procurement.',
    });
  }

  // 2. Privacy Act APP 8, APP 1.4(g) & Part IIIC (NDB)
  const app8DisclosedOverseas = isAppEntity && overseasData === 'overseas_commercial';
  if (isAppEntity && overseasData === 'consumer_uncontrolled') {
    obligations.push({
      id: 'privacy_app8_ndb',
      regime: 'Shadow-AI Containment & Conditional Privacy Act APP 8 / Part IIIC (NDB)',
      status: 'urgent',
      statusLabel: 'Urgent containment (APP 8 / NDB if PII entered)',
      why: 'Personal consumer AI accounts sit outside central workspace governance, audit logging and zero-training terms; where staff input personal information into overseas consumer services outside your effective control, APP 8 overseas-disclosure and Part IIIC data breach obligations can be triggered.',
      action: 'Issue a Workplace AI Policy banning client/personal data in consumer accounts, migrate staff to commercial zero-training workspaces/APIs, and maintain a Part IIIC workflow to assess suspected breaches and notify OAIC and affected individuals as soon as practicable if an eligible data breach occurs.',
    });
  } else if (isAppEntity && overseasData === 'overseas_commercial') {
    obligations.push({
      id: 'privacy_app8_ndb',
      regime: 'Privacy Act 1988 (Cth) - APP 8 Cross-Border, APP 1.4(g) & Part IIIC (NDB)',
      status: 'mandatory',
      statusLabel: 'Mandatory APP 8 & NDB controls',
      why: 'Where personal information is disclosed to an overseas AI recipient outside your effective contractual control (including overseas model inference where storage at rest is Australian), APP 8 reasonable steps or an APP 8.2 exception apply.',
      action: 'Confirm whether OAIC Chapter 8 effective control applies; where an APP 8 overseas disclosure occurs, document APP 8.1/8.2 safeguards, list likely overseas countries where practicable under APP 1.4(g), and maintain Part IIIC eligible-breach notification procedures to OAIC and affected individuals.',
    });
  } else if (isAppEntity) {
    obligations.push({
      id: 'privacy_app8_ndb',
      regime: 'Privacy Act 1988 (Cth) - APP 8 Effective Control & Part IIIC (NDB)',
      status: 'conditional',
      statusLabel: 'Verify effective control & Part IIIC',
      why: 'Under OAIC Chapter 8, routing offshore solely under your organisation’s effective contractual control is a use rather than an APP 8 disclosure, so APP 8 is only triggered if effective control breaks down (for example via uncontrolled external plugins or web grounding).',
      action: 'Verify in-country processing and effective-control contract terms, disable unapproved external web grounding for confidential folders, and keep Part IIIC eligible-breach notification playbooks ready for OAIC and affected individuals.',
    });
  } else {
    obligations.push({
      id: 'privacy_app8_ndb',
      regime: 'Shadow-AI Controls, Record-Specific TFN / Credit Rules & Client Contracts',
      status: overseasData === 'consumer_uncontrolled' ? 'urgent' : 'conditional',
      statusLabel: overseasData === 'consumer_uncontrolled' ? 'Urgent shadow-AI containment (check NDAs & TFN/credit)' : 'Record-specific & NDA checks',
      why: 'Even where the s 6D small-business exemption removes general APP 8 coverage, record-specific Tax File Number (TFN) Rule duties, credit-reporting provisions and client NDAs can apply if staff enter those records or confidential client material into AI tools.',
      action: 'Keep TFNs, credit files and client confidential material out of personal consumer AI accounts; use commercial zero-training workspaces with clear staff rules.',
    });
  }

  // 3. Australian Consumer Law s 18 vs ASIC Act s 12DA (CCA s 131A(2)(a))
  if (sector === 'financial_apra') {
    obligations.push({
      id: 'acl_asic',
      regime: 'ASIC Act 2001 (Cth) s 12DA (Financial Services) & ACL s 18 (Non-Financial Conduct)',
      status: 'mandatory',
      statusLabel: 'Mandatory (financial-services carve-out)',
      why: 'Under CCA s 131A(2)(a), financial services are excluded from ACL Part 2-1 and governed instead by ASIC Act s 12DA prohibiting misleading or deceptive conduct (or conduct likely to mislead or deceive) in trade or commerce. ACL s 18 still applies to non-financial commercial conduct.',
      action: 'Put deterministic validation and named human sign-off in front of customer-facing AI product explanations, pricing/fee quotes, chatbot replies and marketing representations.',
    });
  } else if (sector === 'afsl_accounting_legal') {
    obligations.push({
      id: 'acl_asic',
      regime: 'Australian Consumer Law s 18 & ASIC Act s 12DA (Where Financial Services Apply)',
      status: 'mandatory',
      statusLabel: 'Mandatory (trade or commerce)',
      why: 'ACL s 18 prohibits misleading or deceptive conduct (or conduct likely to mislead or deceive) in trade or commerce with zero general small-business exemption; for AFSL financial-services conduct, CCA s 131A(2)(a) routes misleading conduct to ASIC Act s 12DA.',
      action: 'Verify AI-drafted client advice, quotes, representations and marketing claims via deterministic checks and human review before external issue.',
    });
  } else {
    obligations.push({
      id: 'acl_asic',
      regime: 'Australian Consumer Law (Competition and Consumer Act 2010, Sch 2, s 18)',
      status: 'mandatory',
      statusLabel: 'Mandatory (all AU businesses, zero s 6D exemption)',
      why: 'ACL s 18 prohibits conduct in trade or commerce that is misleading or deceptive, or likely to mislead or deceive, with no small-business exemption. While an isolated clerical error alone does not automatically create liability, inaccurate customer-facing AI quotes, product claims or chatbot promises create direct exposure.',
      action: 'Enforce deterministic code validation for SKU, pricing and GST accuracy and require named human approval before AI-drafted customer quotes, answers or claims go out.',
    });
  }

  // 4. Fair Work, Industrial Instruments & State Workplace Surveillance (conditional applicability check — never auto-mandatory on recruitment alone)
  if (workplaceUse === 'rostering_monitoring' || aiDecisionUse === 'assisting_decisions' || aiDecisionUse === 'solely_automated') {
    obligations.push({
      id: 'fair_work',
      regime: 'Fair Work Act 2009 (Cth), Industrial Instruments & State Workplace Surveillance Laws',
      status: 'conditional',
      statusLabel: 'Applicability check (award, major change & surveillance)',
      why: workplaceUse === 'rostering_monitoring'
        ? 'Recruitment screening alone does not automatically trigger award consultation or surveillance notices. Check whether affected staff are covered by a Modern Award or Enterprise Agreement for either (a) major workplace changes likely to have significant effects OR (b) proposed changes to regular rosters or ordinary hours of work (which trigger consultation without requiring significant effects), and check whether actual employee monitoring triggers state workplace surveillance notice statutes (such as NSW Workplace Surveillance Act 2005 or ACT Workplace Privacy Act 2011).'
        : 'If automated decisions extend to job applicants or employees, check applicable industrial instruments, anti-discrimination statutes and state workplace surveillance rules.',
      action: 'Verify industrial instrument coverage before changing rosters or duties, issue required written notices before enabling any employee surveillance tools, and keep human accountability over hiring and HR decisions.',
    });
  }

  // 5. Call Recording / Voice AI (distinguish TIA Act interception vs state participant recording + statutory exceptions)
  if (phoneRecording !== 'none') {
    obligations.push({
      id: 'call_recording',
      regime: 'TIA Act 1979 (Cth) + State/Territory Surveillance & Listening Devices Acts',
      status: 'conditional',
      statusLabel: phoneRecording === 'national_calls' ? 'Check state consent rules (conservative national control advised)' : 'Check state recording & disclosure rules',
      why: 'Federal TIA Act 1979 ss 6-7 governs live telecommunications interception separately from state/territory participant-recording and subsequent communication laws. While NSW (s 7), ACT (s 4) and Tasmania (s 5) include narrow statutory exceptions, operating across borders without consistent consent creates high compliance risk.',
      action: 'As a conservative national operational control, play an upfront automated recording and AI-agent disclosure before collecting personal info, respect opt-outs, and immediately instruct emergency callers to hang up and dial Triple Zero (000).',
    });
  }

  // 6. APRA CPS 230 / 234 (distinguish regulated entities vs suppliers; materiality test + 4th-party risk + critical-operations tolerances)
  if (sector === 'financial_apra') {
    obligations.push({
      id: 'apra_cps230',
      regime: 'APRA Prudential Standard CPS 230 & CPS 234',
      status: 'mandatory',
      statusLabel: 'Mandatory (live 1 Jul 2025; amended 1 Jul 2026)',
      why: 'APRA-regulated entities must govern operational risk, business continuity and material service providers supporting critical operations or exposing the entity to material operational risk.',
      action: 'Apply the CPS 230 materiality test to register material AI service providers (not every trivial tool), manage relevant fourth-party model dependencies separately, and maintain board-approved disruption tolerances and tested manual fallbacks on critical operations.',
    });
  } else if (sector === 'afsl_accounting_legal') {
    obligations.push({
      id: 'sector_codes',
      regime: 'Registration-Gated Duties (AFSL / TPB / APES 110 / Legal Privilege & CPS 230 Supply)',
      status: 'conditional',
      statusLabel: 'Check registration & client contracts',
      why: 'Not every advisory, accounting, broking or legal firm shares the same statutory regime: duties depend strictly on whether you hold an AFSL, TPB tax/BAS registration, APES 110 membership, legal practising certificates or act as a material supplier to an APRA-regulated entity.',
      action: 'Map only the registrations that bind your practice, isolate matter/client permissions, disable model training in writing, and require qualified human review of every legal citation, tax calculation or advice output.',
    });
  }

  // 7. TGA SaMD & CDSS Exemption (10 Nov 2026 guidance — Schedule 4 Part 2 item 2.15)
  if (sector === 'healthcare_ndis' || workplaceUse === 'clinical_scribe_cdss') {
    obligations.push({
      id: 'tga_samd',
      regime: 'Therapeutic Goods Act 1989 (Cth) - TGA SaMD & CDSS Exemption (Sch 4 Pt 2 item 2.15)',
      status: 'conditional',
      statusLabel: 'Applicability check (5 CDSS exemption criteria)',
      why: 'Pure administrative transcription/formatting is generally not a medical device. Under TGA’s 10 November 2026 guidance, even a digital scribe suggesting diagnoses (Example 5) may qualify as exempt CDSS rather than requiring automatic ARTG inclusion if it satisfies all five criteria in Schedule 4 Part 2 item 2.15 (while developer disclaimers alone never override actual functionality).',
      action: 'Audit actual software features against all five Schedule 4 Part 2 item 2.15 CDSS exemption criteria (including whether clinicians can independently review the basis of outputs), verify ARTG status where non-exempt, and confirm patient consent.',
    });
  }

  // 8. Education / Government supplier obligations (conditional on entity type & contract — never auto-force DTA policy)
  if (sector === 'education_public') {
    obligations.push({
      id: 'public_edu_gov',
      regime: 'Public-Sector AI Assurance (DTA Policy v2.1), State Privacy & TEQSA / ASQA Rules',
      status: 'conditional',
      statusLabel: 'Check entity type & contract terms',
      why: 'The DTA Policy for the Responsible Use of AI in Government (v2.1) binds covered Commonwealth entities directly and flows to private suppliers only where required by contract or procurement rules; TEQSA/ASQA and state privacy acts (such as NSW PPIP Act or VIC PDP Act) depend on institutional registration and jurisdiction.',
      action: 'Check your specific Commonwealth/state tender clauses and regulator scope, separate student or citizen records from model training pools, and document named human accountability for assessment or public-service decisions.',
    });
  }

  // 9. National AI Plan & National AI Centre Essential AI Practices (replaced Voluntary AI Safety Standard)
  obligations.push({
    id: 'national_ai_plan',
    regime: 'National AI Plan, Australian AI Safety Institute (AISI) & Essential AI Practices',
    regulator: 'DISR / AISI / National AI Centre',
    status: 'watch',
    statusLabel: 'Active baseline guidance (non-statutory)',
    why: 'Australia has no standalone EU-style AI Act in force as at 17 December 2026 (the November 2026 Australian AI Standards legislative announcement remains a proposal). DISR replaced the earlier Voluntary AI Safety Standard with the National AI Centre’s Essential AI Practices.',
    action: 'Assign one senior AI governance owner, maintain a simple AI tool and decision register aligned with Essential AI Practices, and test 50 real historical records before deploying any workflow.',
  });

  obligations.sort((a, b) => statusRank(a.status) - statusRank(b.status));

  const urgentCount = obligations.filter((o) => o.status === 'urgent').length;
  const mandatoryCount = obligations.filter((o) => o.status === 'mandatory').length;
  const conditionalCount = obligations.filter((o) => o.status === 'conditional').length;
  const actionNowCount = urgentCount + mandatoryCount;

  const parts = [];
  if (urgentCount > 0) parts.push(`${urgentCount} urgent`);
  if (mandatoryCount > 0) parts.push(`${mandatoryCount} confirmed mandatory`);
  if (conditionalCount > 0) parts.push(`${conditionalCount} applicability check${conditionalCount === 1 ? '' : 's'}`);
  const headline = `${parts.join(' + ')} mapped for this profile`;

  // Honest dynamic status banner — never falsely declares APP 1.7 or APP 8 triggered when inputs don't trigger them!
  let appStatusText;
  if (!isAppEntity) {
    appStatusText = healthCoverageCheck
      ? 'Privacy Act status: General s 6D selected - verify s 6D(4)(b) health service + health info carve-out first'
      : 'Privacy Act status: General s 6D small-business exemption selected (confirm carve-outs; ACL & record-specific rules still apply)';
  } else if (overseasData === 'consumer_uncontrolled') {
    appStatusText = app17Triggered
      ? 'Privacy Act status: Covered APP entity - APP 1.7-1.9 (ADM) active; urgent shadow-AI containment (APP 8/NDB apply if PII enters overseas consumer tools)'
      : 'Privacy Act status: Covered APP entity - urgent shadow-AI containment (APP 8/NDB apply if PII enters overseas consumer tools; APP 1.7 not triggered on drafting-only)';
  } else if (app17Triggered && app8DisclosedOverseas) {
    appStatusText = 'Privacy Act status: Covered APP entity - APP 1.7-1.9 (ADM) and APP 8 (overseas disclosure) triggers active';
  } else if (app17Triggered) {
    appStatusText = 'Privacy Act status: Covered APP entity - APP 1.7-1.9 (ADM) active; verify OAIC Ch 8 effective control for APP 8';
  } else if (app8DisclosedOverseas) {
    appStatusText = 'Privacy Act status: Covered APP entity - APP 8 (overseas disclosure) active; APP 1.7 not triggered on drafting-only inputs';
  } else {
    appStatusText = 'Privacy Act status: Covered APP entity - neither APP 1.7 (ADM) nor APP 8 disclosure triggered on current drafting/control inputs';
  }

  const app17Tag = app17Triggered
    ? 'APP1.7'
    : isAppEntity
      ? 'APP-nilADM'
      : healthCoverageCheck
        ? 'check-s6D4b'
        : 's6D';
  const shortContext = `laws:${sector}|${app17Tag}|${actionNowCount}confirmed|${conditionalCount}checks`.slice(0, 80);

  return {
    verifiedDate: AI_LAWS_VERIFIED_DATE,
    inputs: {
      turnoverTier,
      sector,
      aiDecisionUse,
      phoneRecording,
      overseasData,
      workplaceUse,
    },
    isAppEntity,
    healthCoverageCheck,
    app17Triggered,
    app8DisclosedOverseas,
    urgentCount,
    mandatoryCount,
    conditionalCount,
    actionNowCount,
    headline,
    appStatusText,
    criticalFlags,
    obligations,
    shortContext,
  };
}

/**
 * Generates a clean, zero-backlink, CC-BY-4.0 plain-text/Markdown operational readiness checklist locally in the browser.
 * Strictly zero dollar figures, zero em dashes, zero promotional links.
 */
export function buildAuAiLawsChecklistMarkdown(result) {
  const lines = [
    '# Australian AI Laws & Compliance Readiness Checklist',
    `Verified baseline date: ${result.verifiedDate} (Australia - operational readiness guide, not legal advice)`,
    '',
    '## Organisation Profile Selected (Local Browser Only)',
    `- Privacy Act tier: ${LAW_TURNOVER_TIERS[result.inputs.turnoverTier].label}`,
    `- Sector: ${LAW_SECTORS[result.inputs.sector].label}`,
    `- AI decision role: ${LAW_DECISION_USES[result.inputs.aiDecisionUse].label}`,
    `- Phone / voice AI: ${LAW_PHONE_MODES[result.inputs.phoneRecording].label}`,
    `- Cross-border / tool controls: ${LAW_OVERSEAS_MODES[result.inputs.overseasData].label}`,
    `- Workplace / clinical scope: ${LAW_WORKPLACE_MODES[result.inputs.workplaceUse].label}`,
    `- Privacy Act assessment: ${result.appStatusText}`,
    '',
  ];

  if (result.criticalFlags.length) {
    lines.push('## Immediate Risk & Applicability Flags');
    result.criticalFlags.forEach((f) => lines.push(`- ${f}`));
    lines.push('');
  }

  lines.push(`## Mapped Australian Legal & Governance Regimes (${result.obligations.length})`);
  result.obligations.forEach((o, i) => {
    lines.push(`${i + 1}. [${o.statusLabel.toUpperCase()}] ${o.regime}`);
    lines.push(`   - Why it applies or requires checking: ${o.why}`);
    lines.push(`   - Engineering & governance action: ${o.action}`);
  });

  lines.push('');
  lines.push('## Primary Australian Regulatory Sources to Verify With Legal Counsel');
  lines.push('- Office of the Australian Information Commissioner (OAIC): Privacy Act ss 6D-6E, APP Guidelines Chapters 1 & 8, APP 1.7-1.9 ADM Fact Sheet and Part IIIC NDB guidance (oaic.gov.au)');
  lines.push('- Department of Industry, Science and Resources: National AI Plan, AISI & National AI Centre Essential AI Practices (industry.gov.au)');
  lines.push('- Australian Competition and Consumer Commission (ACCC): Australian Consumer Law s 18 guidance (accc.gov.au)');
  lines.push('- Fair Work Ombudsman / Fair Work Commission: Industrial instrument consultation & workplace monitoring guidance (fairwork.gov.au)');
  if (result.inputs.sector === 'financial_apra' || result.inputs.sector === 'afsl_accounting_legal') {
    lines.push('- Australian Securities and Investments Commission (ASIC): ASIC Act s 12DA financial-services misleading conduct rules (asic.gov.au)');
  }
  if (result.inputs.sector === 'financial_apra') {
    lines.push('- Australian Prudential Regulation Authority (APRA): Prudential Standards CPS 230 (2025/2026) & CPS 234 (apra.gov.au)');
  }
  if (result.inputs.sector === 'healthcare_ndis' || result.inputs.workplaceUse === 'clinical_scribe_cdss') {
    lines.push('- Therapeutic Goods Administration (TGA): 10 Nov 2026 CDSS & digital scribe guidance, Schedule 4 Part 2 item 2.15 (tga.gov.au)');
  }
  lines.push('');
  lines.push('Licence: CC BY 4.0 reusable operational checklist. Review formal statutory obligations with qualified Australian legal counsel.');
  return lines.join('\n');
}
