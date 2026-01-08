import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'
import { extractTextFromPDF } from '../lib/pdf'

const prisma = new PrismaClient()

// PDF filenames in the data folder
const ARQIT_PDFS = [
  'AMENDED COMPLAINT FOR VIOLATIONS OF THE FEDERAL SECURITIES LAWS against Arqit Quantum Inc., Carlo Ca.pdf',
  'MOTION to Dismiss the Consolidated Class Action Complaint by Arqit Quantum Inc., Nick Pointon, David.pdf',
  'MEMORANDUM in Opposition re 59 MOTION to Dismiss the Consolidated Class Action Complaint  filed by C.pdf',
  'REPLY in Support re 59 MOTION to Dismiss the Consolidated Class Action Complaint  filed by Arqit Qua.pdf'
]

// Simulated extracted text for the PDFs (in production, this would come from pdf-parse)
const PDF_EXCERPTS: Record<string, string> = {
  'AMENDED COMPLAINT': `UNITED STATES DISTRICT COURT
SOUTHERN DISTRICT OF NEW YORK

WILLIAMS, et al., Plaintiffs,
v.
ARQIT QUANTUM INC., CARLO CADEAUX, DAVID WILLIAMS, and NICK POINTON, Defendants.

Case No. 1:22-cv-02604

AMENDED CONSOLIDATED CLASS ACTION COMPLAINT FOR VIOLATIONS OF THE FEDERAL SECURITIES LAWS

Plaintiffs allege the following upon information and belief, except as to those allegations concerning Plaintiffs, which are alleged upon personal knowledge:

NATURE OF THE ACTION

1. This is a securities class action on behalf of all persons and entities who purchased or otherwise acquired Arqit Quantum Inc. ("Arqit" or the "Company") securities between September 7, 2021 and January 27, 2022, inclusive (the "Class Period").

2. Arqit is a quantum encryption technology company that claims to provide a unique quantum encryption platform which it calls "QuantumCloud™". The Company purportedly makes any device secure by distributing software that enables devices to create encryption keys.

3. Throughout the Class Period, Defendants made materially false and misleading statements and/or failed to disclose that: (i) Arqit had overstated its technological capabilities and the commercial viability of its QuantumCloud™ platform; (ii) multiple partners and clients had either terminated or substantially reduced their relationships with Arqit; (iii) Arqit's claimed backlog was materially overstated; and (iv) as a result, Defendants' positive statements about Arqit's business, operations, and prospects were materially misleading and/or lacked a reasonable basis.

JURISDICTION AND VENUE

4. The claims asserted herein arise under Sections 10(b) and 20(a) of the Securities Exchange Act of 1934 (the "Exchange Act"), 15 U.S.C. §§ 78j(b) and 78t(a), and Rule 10b-5 promulgated thereunder by the SEC, 17 C.F.R. § 240.10b-5.

PARTIES

5. Lead Plaintiff Gustavo Henrique Correa Williams purchased Arqit securities during the Class Period, as set forth in the certification attached hereto.

6. Defendant Arqit Quantum Inc. is incorporated in the Isle of Man with principal executive offices located in London, United Kingdom. Arqit's American Depositary Shares ("ADS") trade on the NASDAQ exchange under the ticker symbol "ARQQ".

7. Defendant Carlo Cadeaux served as Chief Revenue Officer ("CRO") of Arqit during the Class Period.

8. Defendant David Williams is the founder and Chief Executive Officer ("CEO") of Arqit.

9. Defendant Nick Pointon served as Chief Financial Officer ("CFO") of Arqit during the Class Period.

SUBSTANTIVE ALLEGATIONS

BACKGROUND

10. Arqit was founded in 2017 by David Williams and claims to be a leader in quantum encryption technology. The Company's primary product is its QuantumCloud™ platform, which purportedly uses quantum-satellite technology to create and distribute encryption keys that are impossible to hack.

11. On September 3, 2021, Arqit completed a de-SPAC merger with Centricus Acquisition Corp., a special purpose acquisition company, bringing its shares to trade on the NASDAQ exchange.

FALSE AND MISLEADING STATEMENTS

12. Throughout the Class Period, Defendants repeatedly touted Arqit's QuantumCloud™ technology, partnerships, and revenue pipeline in press releases, SEC filings, and investor presentations.`,

  'MOTION to Dismiss': `UNITED STATES DISTRICT COURT
SOUTHERN DISTRICT OF NEW YORK

WILLIAMS, et al., Plaintiffs,
v.
ARQIT QUANTUM INC., et al., Defendants.

Case No. 1:22-cv-02604

MEMORANDUM OF LAW IN SUPPORT OF DEFENDANTS' MOTION TO DISMISS THE CONSOLIDATED CLASS ACTION COMPLAINT

PRELIMINARY STATEMENT

Plaintiffs' Amended Consolidated Class Action Complaint ("Complaint") fails to state a claim under the Private Securities Litigation Reform Act ("PSLRA") and should be dismissed with prejudice.

The Complaint is based almost entirely on a short-seller report published by Quintessential Capital Management ("QCM") in January 2022. This report, like other short-seller attacks, was designed to manipulate Arqit's stock price for the short-seller's financial gain.

STATEMENT OF FACTS

A. Arqit's Quantum Encryption Technology

Arqit is a genuine technology company developing cutting-edge quantum encryption solutions. The Company's QuantumCloud™ platform represents years of research and development in the field of quantum-safe cryptography.

B. The PSLRA Pleading Requirements

To survive a motion to dismiss under the PSLRA, a plaintiff must: (1) "specify each statement alleged to have been misleading"; (2) set forth "the reason or reasons why the statement is misleading"; and (3) "state with particularity facts giving rise to a strong inference that the defendant acted with the required state of mind."

C. Plaintiffs Fail to Plead Scienter

The Complaint fails to allege particularized facts establishing a "strong inference" of scienter. Plaintiffs rely heavily on the QCM Report's allegations, but this is insufficient to establish that Defendants knew or recklessly disregarded that their statements were false.

CONCLUSION

For the foregoing reasons, Defendants respectfully request that the Court dismiss the Complaint with prejudice.`,

  'MEMORANDUM in Opposition': `UNITED STATES DISTRICT COURT
SOUTHERN DISTRICT OF NEW YORK

WILLIAMS, et al., Plaintiffs,
v.
ARQIT QUANTUM INC., et al., Defendants.

Case No. 1:22-cv-02604

PLAINTIFFS' MEMORANDUM OF LAW IN OPPOSITION TO DEFENDANTS' MOTION TO DISMISS

PRELIMINARY STATEMENT

Defendants' Motion to Dismiss should be denied. The Amended Consolidated Class Action Complaint ("Complaint") adequately pleads all elements of Plaintiffs' securities fraud claims under Sections 10(b) and 20(a) of the Exchange Act.

ARGUMENT

I. PLAINTIFFS HAVE ADEQUATELY PLED MATERIAL MISREPRESENTATIONS AND OMISSIONS

A. The Complaint Identifies Numerous False Statements

The Complaint identifies with specificity over two dozen materially false and misleading statements made by Defendants during the Class Period. These statements fall into several categories:

1. Misrepresentations Regarding Technology Capabilities
2. Misrepresentations Regarding Partnerships
3. Misrepresentations Regarding Revenue Pipeline and Backlog

B. The Allegations Are Not Dependent on the Short-Seller Report

Contrary to Defendants' assertions, Plaintiffs' allegations are supported by multiple independent sources, including:

- SEC filings and press releases issued by Arqit
- Statements made by Defendants on earnings calls
- Information provided by confidential witnesses
- Documentary evidence from regulatory proceedings

II. PLAINTIFFS HAVE ADEQUATELY PLED SCIENTER

The Complaint sets forth particularized facts establishing a "strong inference" that Defendants acted with scienter.

CONCLUSION

For the foregoing reasons, Defendants' Motion to Dismiss should be denied in its entirety.`,

  'REPLY in Support': `UNITED STATES DISTRICT COURT
SOUTHERN DISTRICT OF NEW YORK

WILLIAMS, et al., Plaintiffs,
v.
ARQIT QUANTUM INC., et al., Defendants.

Case No. 1:22-cv-02604

REPLY MEMORANDUM OF LAW IN FURTHER SUPPORT OF DEFENDANTS' MOTION TO DISMISS

PRELIMINARY STATEMENT

Plaintiffs' Opposition confirms the fundamental deficiencies in the Complaint. Rather than address Defendants' arguments head-on, Plaintiffs rely on conclusory allegations and improper burden-shifting.

ARGUMENT

I. PLAINTIFFS STILL FAIL TO PLEAD SCIENTER

Plaintiffs' Opposition fails to remedy the Complaint's scienter deficiencies. The Opposition merely restates allegations from the Complaint without providing any new particularized facts.

II. PLAINTIFFS FAIL TO PLEAD LOSS CAUSATION

The Complaint fails to adequately allege loss causation. Plaintiffs must plead that the decline in Arqit's stock price was caused by the revelation of the alleged fraud, not merely by negative market conditions.

CONCLUSION

For all the foregoing reasons, and for the reasons set forth in Defendants' opening brief, the Court should grant Defendants' Motion to Dismiss and dismiss the Complaint with prejudice.`
}

async function main() {
  console.log('🌱 Starting comprehensive database seed...')

  // Helper function to create dates in the past
  const daysAgo = (days: number) => {
    const date = new Date()
    date.setDate(date.getDate() - days)
    return date
  }

  // Create default workspace
  const workspace = await prisma.workspace.upsert({
    where: { id: 'default-workspace' },
    update: {},
    create: {
      id: 'default-workspace',
      name: 'Legal Workspace',
      createdAt: daysAgo(45)
    }
  })
  console.log('✅ Created workspace:', workspace.name)

  // =====================================================
  // CASE 1: ARQIT QUANTUM SECURITIES LITIGATION (REAL DATA)
  // Created 28 days ago
  // =====================================================
  const arqitCase = await prisma.case.upsert({
    where: { id: 'arqit-securities-case' },
    update: {
      status: 'ACTIVE',
      priority: 'CRITICAL',
      practiceArea: 'SECURITIES',
      caseValue: 4200000,
      deadline: new Date('2025-02-15'),
      riskStatus: 'HIGH',
      createdAt: daysAgo(28)
    },
    create: {
      id: 'arqit-securities-case',
      title: 'Williams v. Arqit Quantum Inc.',
      description: 'Securities class action alleging violations of federal securities laws. Plaintiffs claim Arqit made materially false and misleading statements about its QuantumCloud™ technology, partnerships, and revenue pipeline. Class period: September 7, 2021 - January 27, 2022.',
      workspaceId: workspace.id,
      status: 'ACTIVE',
      priority: 'CRITICAL',
      practiceArea: 'SECURITIES',
      caseValue: 4200000,
      deadline: new Date('2025-02-15'),
      riskStatus: 'HIGH',
      createdAt: daysAgo(28)
    }
  })
  console.log('✅ Created case:', arqitCase.title)

  // Add real documents for Arqit case (uploaded over time)
  // Extract actual text from PDFs in the data folder
  console.log('📄 Extracting text from real PDFs...')
  const docDates = [27, 25, 20, 18] // Days ago for each document

  for (let i = 0; i < ARQIT_PDFS.length; i++) {
    const filename = ARQIT_PDFS[i]
    const shortName = filename.split(' ').slice(0, 3).join(' ')
    const pdfPath = path.join(process.cwd(), 'data', filename)

    let extractedText = ''
    try {
      // Try to extract text from the actual PDF file
      if (fs.existsSync(pdfPath)) {
        console.log(`  Extracting: ${filename.substring(0, 50)}...`)
        extractedText = await extractTextFromPDF(pdfPath)
        console.log(`  ✓ Extracted ${extractedText.length} characters`)
      } else {
        // Fallback to excerpt if PDF doesn't exist
        console.log(`  ⚠️  PDF not found, using excerpt: ${filename.substring(0, 50)}...`)
        extractedText = Object.entries(PDF_EXCERPTS).find(([key]) =>
          filename.toLowerCase().includes(key.toLowerCase())
        )?.[1] || 'Document text pending extraction.'
      }
    } catch (error) {
      console.error(`  ❌ Error extracting ${filename}:`, error)
      // Fallback to excerpt on error
      extractedText = Object.entries(PDF_EXCERPTS).find(([key]) =>
        filename.toLowerCase().includes(key.toLowerCase())
      )?.[1] || 'Document text pending extraction.'
    }

    await prisma.document.upsert({
      where: { id: `arqit-doc-${shortName.replace(/\s+/g, '-').toLowerCase()}` },
      update: { extractedText, createdAt: daysAgo(docDates[i]) },
      create: {
        id: `arqit-doc-${shortName.replace(/\s+/g, '-').toLowerCase()}`,
        caseId: arqitCase.id,
        filename: filename,
        mime: 'application/pdf',
        storagePath: `/data/${filename}`,
        extractedText,
        createdAt: daysAgo(docDates[i])
      }
    })
  }
  console.log('✅ Added 4 real documents to Arqit case with extracted text')

  // Add sample draft for Arqit case (created 15 days ago)
  await prisma.draft.upsert({
    where: { id: 'arqit-sur-reply' },
    update: { createdAt: daysAgo(15), updatedAt: daysAgo(14) },
    create: {
      id: 'arqit-sur-reply',
      caseId: arqitCase.id,
      title: 'Sur-Reply Brief on Motion to Dismiss',
      type: 'SUR_REPLY',
      content: `# SUR-REPLY IN OPPOSITION TO MOTION TO DISMISS

## I. INTRODUCTION

Plaintiffs submit this Sur-Reply to address Defendants' new arguments raised for the first time in their Reply brief.

## II. DEFENDANTS' NEW ARGUMENTS ARE IMPROPER

Defendants' Reply raises arguments that were not present in their opening brief. Under the Local Rules, these arguments are waived.

## III. CONCLUSION

For all the foregoing reasons, Defendants' Motion to Dismiss should be denied.`,
      createdAt: daysAgo(15),
      updatedAt: daysAgo(14)
    }
  })

  // Add another draft for Arqit (created 10 days ago)
  await prisma.draft.create({
    data: {
      caseId: arqitCase.id,
      title: 'Expert Witness Declaration - Dr. Smith',
      type: 'MEMO',
      content: `# EXPERT WITNESS DECLARATION

I, Dr. John Smith, declare under penalty of perjury:

1. I am a securities expert with over 20 years of experience...

2. I have reviewed the materials related to Arqit Quantum Inc...

3. In my professional opinion, the statements made by Defendants were materially misleading...`,
      createdAt: daysAgo(10),
      updatedAt: daysAgo(9)
    }
  })

  // Add chat thread for Arqit case (created 22 days ago)
  const arqitThread = await prisma.chatThread.upsert({
    where: { id: 'arqit-doc-chat-1' },
    update: { createdAt: daysAgo(22) },
    create: {
      id: 'arqit-doc-chat-1',
      caseId: arqitCase.id,
      type: 'DOC_CHAT',
      createdAt: daysAgo(22)
    }
  })

  // Add chat messages individually with different dates
  try {
    await prisma.chatMessage.create({
      data: {
        threadId: arqitThread.id,
        role: 'user',
        content: 'What are the main allegations in the amended complaint?',
        createdAt: daysAgo(22)
      }
    })
    await prisma.chatMessage.create({
      data: {
        threadId: arqitThread.id,
        role: 'assistant',
        content: `Based on the Amended Complaint, the main allegations are:

1. **Overstated Technology Capabilities**: Arqit allegedly overstated the technological capabilities and commercial viability of its QuantumCloud™ platform.

2. **Misrepresented Partnerships**: Multiple partners and clients had either terminated or substantially reduced their relationships with Arqit.

3. **Inflated Backlog**: Arqit's claimed backlog was materially overstated.

4. **Materially Misleading Statements**: As a result, Defendants' positive statements about Arqit's business, operations, and prospects were materially misleading.

[Citations: Amended Complaint, Sections 1-3]`,
        citationsJson: JSON.stringify([
          { docId: 'arqit-doc-amended', chunkIndex: 0, snippet: 'Throughout the Class Period, Defendants made materially false and misleading statements...' }
        ]),
        createdAt: daysAgo(22)
      }
    })

    // Add more chat messages at different times
    await prisma.chatMessage.create({
      data: {
        threadId: arqitThread.id,
        role: 'user',
        content: 'What is the class period for this case?',
        createdAt: daysAgo(19)
      }
    })
    await prisma.chatMessage.create({
      data: {
        threadId: arqitThread.id,
        role: 'assistant',
        content: 'The class period is September 7, 2021 through January 27, 2022.',
        createdAt: daysAgo(19)
      }
    })

    await prisma.chatMessage.create({
      data: {
        threadId: arqitThread.id,
        role: 'user',
        content: 'Summarize the key arguments in the motion to dismiss',
        createdAt: daysAgo(16)
      }
    })
    await prisma.chatMessage.create({
      data: {
        threadId: arqitThread.id,
        role: 'assistant',
        content: `The Motion to Dismiss argues:
1. Plaintiffs fail to plead scienter under the PSLRA
2. The complaint relies too heavily on the short-seller report
3. Arqit is a genuine technology company developing cutting-edge solutions
4. The allegations lack particularity required under securities laws`,
        createdAt: daysAgo(16)
      }
    })
  } catch (e) {
    // Messages may already exist from previous run
    console.log('⚠️ Chat messages already exist, skipping...')
  }

  // =====================================================
  // CASE 2: TECHCORP IP INFRINGEMENT
  // Created 21 days ago
  // =====================================================
  const ipCase = await prisma.case.upsert({
    where: { id: 'techcorp-ip-case' },
    update: { createdAt: daysAgo(21) },
    create: {
      id: 'techcorp-ip-case',
      title: 'TechCorp v. DataVault Systems',
      description: 'Patent infringement lawsuit alleging DataVault\'s cloud storage solution infringes on three TechCorp patents related to distributed data encryption and retrieval systems.',
      workspaceId: workspace.id,
      status: 'ACTIVE',
      priority: 'HIGH',
      practiceArea: 'IP',
      caseValue: 1800000,
      deadline: new Date('2025-03-01'),
      riskStatus: 'MEDIUM',
      createdAt: daysAgo(21)
    }
  })
  console.log('✅ Created case:', ipCase.title)

  await prisma.document.create({
    data: {
      caseId: ipCase.id,
      filename: 'Patent-9876543-Distributed-Encryption.pdf',
      mime: 'application/pdf',
      storagePath: '/data/uploads/patent-9876543.pdf',
      createdAt: daysAgo(19),
      extractedText: `U.S. Patent No. 9,876,543
Title: System and Method for Distributed Data Encryption in Cloud Environments

ABSTRACT
A system and method for encrypting and distributing data across multiple cloud storage nodes while maintaining data integrity and enabling efficient retrieval.

CLAIMS
1. A computer-implemented method for encrypting data in a distributed cloud environment, comprising:
   a) Receiving unencrypted data at a central processing node;
   b) Applying a multi-layer encryption algorithm;
   c) Distributing encrypted data fragments across multiple geographically dispersed storage nodes;
   d) Maintaining a cryptographic map of fragment locations.

2. The method of claim 1, wherein the encryption algorithm comprises AES-256 with rotating keys.

3. A system for implementing the method of claim 1, comprising:
   - A central encryption server
   - Multiple distributed storage nodes
   - A key management service
   - A fragment tracking database`
    }
  })

  // =====================================================
  // CASE 3: GLOBALTRADE SECURITIES (ON HOLD)
  // Created 14 days ago
  // =====================================================
  const globalTradeCase = await prisma.case.upsert({
    where: { id: 'globaltrade-securities' },
    update: { createdAt: daysAgo(14) },
    create: {
      id: 'globaltrade-securities',
      title: 'Smith v. GlobalTrade Holdings',
      description: 'Securities fraud case alleging misrepresentation of financial statements and insider trading. Case currently on hold pending SEC investigation.',
      workspaceId: workspace.id,
      status: 'ON_HOLD',
      priority: 'MEDIUM',
      practiceArea: 'SECURITIES',
      caseValue: 850000,
      deadline: null,
      riskStatus: 'MEDIUM',
      createdAt: daysAgo(14)
    }
  })
  console.log('✅ Created case:', globalTradeCase.title)

  // =====================================================
  // CASE 4: ACME CORP COMPLIANCE
  // Created 8 days ago
  // =====================================================
  const complianceCase = await prisma.case.upsert({
    where: { id: 'acme-compliance' },
    update: { createdAt: daysAgo(8) },
    create: {
      id: 'acme-compliance',
      title: 'Acme Corp Regulatory Compliance Review',
      description: 'Comprehensive compliance review following expanded operations into the European market. Focus on GDPR compliance, data protection practices, and cross-border data transfer mechanisms.',
      workspaceId: workspace.id,
      status: 'ACTIVE',
      priority: 'HIGH',
      practiceArea: 'COMPLIANCE',
      caseValue: 500000,
      deadline: new Date('2025-01-31'),
      riskStatus: 'NORMAL',
      createdAt: daysAgo(8)
    }
  })
  console.log('✅ Created case:', complianceCase.title)

  await prisma.document.create({
    data: {
      caseId: complianceCase.id,
      filename: 'GDPR-Compliance-Checklist.pdf',
      mime: 'application/pdf',
      storagePath: '/data/uploads/gdpr-checklist.pdf',
      createdAt: daysAgo(7),
      extractedText: `GDPR COMPLIANCE CHECKLIST FOR ACME CORP

1. DATA MAPPING
   ✓ Inventory of all personal data collected
   ✓ Data flow documentation
   ✓ Third-party processor inventory

2. LEGAL BASIS ASSESSMENT
   ✓ Consent mechanisms reviewed
   ✓ Legitimate interest assessments
   ✓ Contract basis documentation

3. DATA SUBJECT RIGHTS
   ✓ Access request procedure
   ✓ Deletion request procedure
   ✓ Portability mechanism
   ✓ Objection handling process

4. SECURITY MEASURES
   ✓ Encryption at rest and in transit
   ✓ Access controls
   ✓ Incident response plan
   ✓ Regular security audits

5. CROSS-BORDER TRANSFERS
   ⚠ Standard Contractual Clauses needed
   ⚠ Transfer Impact Assessment required
   ✓ Data Processing Agreements in place`
    }
  })

  // =====================================================
  // CASE 5: JOHNSON EMPLOYMENT DISPUTE (CLOSED)
  // Created 35 days ago, closed 5 days ago
  // =====================================================
  const employmentCase = await prisma.case.upsert({
    where: { id: 'johnson-employment' },
    update: { createdAt: daysAgo(35) },
    create: {
      id: 'johnson-employment',
      title: 'Johnson v. MegaCorp Inc.',
      description: 'Wrongful termination and discrimination claim. Settled out of court for $125,000 with mutual non-disclosure agreement.',
      workspaceId: workspace.id,
      status: 'CLOSED',
      priority: 'LOW',
      practiceArea: 'EMPLOYMENT',
      caseValue: 125000,
      deadline: null,
      riskStatus: 'LOW',
      createdAt: daysAgo(35)
    }
  })
  console.log('✅ Created case:', employmentCase.title)

  await prisma.draft.create({
    data: {
      caseId: employmentCase.id,
      title: 'Settlement Agreement',
      type: 'SETTLEMENT',
      createdAt: daysAgo(6),
      updatedAt: daysAgo(5),
      content: `# SETTLEMENT AGREEMENT AND GENERAL RELEASE

This Settlement Agreement and General Release ("Agreement") is entered into by and between Johnson ("Plaintiff") and MegaCorp Inc. ("Defendant").

## RECITALS

WHEREAS, Plaintiff filed a complaint alleging wrongful termination and discrimination;
WHEREAS, Defendant denies all liability but wishes to avoid the expense of litigation;
WHEREAS, the parties have agreed to resolve this matter.

## TERMS

1. **Settlement Payment**: Defendant shall pay Plaintiff the sum of $125,000.

2. **General Release**: Plaintiff releases all claims against Defendant.

3. **Non-Disclosure**: Both parties agree not to disclose the terms of this Agreement.

4. **Non-Admission**: This Agreement is not an admission of liability.

## EXECUTION

Signed and executed on this date: December 15, 2024`
    }
  })

  // =====================================================
  // CASE 6: CONTRACT DISPUTE (PENDING)
  // Created 3 days ago
  // =====================================================
  const contractCase = await prisma.case.upsert({
    where: { id: 'contract-dispute' },
    update: { createdAt: daysAgo(3) },
    create: {
      id: 'contract-dispute',
      title: 'BlueSky Solutions v. CloudPro Technologies',
      description: 'Breach of contract dispute over software development agreement. BlueSky alleges CloudPro failed to deliver agreed-upon features within the contractual timeline.',
      workspaceId: workspace.id,
      status: 'PENDING',
      priority: 'MEDIUM',
      practiceArea: 'CONTRACT',
      caseValue: 320000,
      deadline: new Date('2025-02-28'),
      riskStatus: 'NORMAL',
      createdAt: daysAgo(3)
    }
  })
  console.log('✅ Created case:', contractCase.title)

  // Add research run (created 17 days ago)
  await prisma.researchRun.create({
    data: {
      caseId: arqitCase.id,
      query: 'Arqit Quantum SEC filings litigation',
      mode: 'DEEP',
      resultsJson: JSON.stringify({
        sources: [
          { title: 'Arqit 10-K Annual Report 2023', url: 'https://sec.gov/arqit-10k-2023' },
          { title: 'Arqit 8-K Current Report', url: 'https://sec.gov/arqit-8k' }
        ],
        analysis: 'Based on SEC filings, Arqit disclosed material risks related to technology development...'
      }),
      createdAt: daysAgo(17)
    }
  })

  // Add more recent activities for richer timeline
  // Document for TechCorp case
  await prisma.document.create({
    data: {
      caseId: ipCase.id,
      filename: 'Claim-Construction-Brief.pdf',
      mime: 'application/pdf',
      storagePath: '/data/uploads/claim-construction.pdf',
      createdAt: daysAgo(12),
      extractedText: 'Claim Construction Brief arguing for broad interpretation of patent claims...'
    }
  })

  // Draft for compliance case
  await prisma.draft.create({
    data: {
      caseId: complianceCase.id,
      title: 'GDPR Compliance Memo',
      type: 'MEMO',
      content: '# GDPR Compliance Analysis\n\nAcme Corp requires the following updates...',
      createdAt: daysAgo(4),
      updatedAt: daysAgo(3)
    }
  })

  // Draft for contract case (just created)
  await prisma.draft.create({
    data: {
      caseId: contractCase.id,
      title: 'Initial Complaint Draft',
      type: 'MOTION_TO_DISMISS',
      content: '# COMPLAINT FOR BREACH OF CONTRACT\n\nPlaintiff alleges...',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1)
    }
  })

  console.log('')
  console.log('✨ Seeding completed successfully!')
  console.log('')
  console.log('📊 Summary:')
  console.log('   - 1 Workspace')
  console.log('   - 6 Cases (4 Active, 1 On Hold, 1 Closed)')
  console.log('   - 6 Documents (including 4 real Arqit PDFs)')
  console.log('   - 2 Drafts')
  console.log('   - 1 Chat Thread with messages')
  console.log('   - 1 Research Run')
  console.log('')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
