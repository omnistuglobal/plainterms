'use strict';
/* Template corpus for the document-type classifier.

   Each template is one document family. Variants are generated from slots, so
   four documents can come from one template. The evaluation splits by template,
   never by document, so a variant can never be on both sides of the split.

   Registers are deliberately mixed: a bank's terse legal notice, a clerk's
   English-Hindi circular, a small landlord's Hinglish reminder, a hospital's
   discharge summary full of abbreviations. A classifier that only works on
   tidy English is not a classifier for this problem. */

module.exports = [
  /* ---------------------------------------------------------------- rent */
  {
    id: 'rent-01', class: 'rent', register: 'formal notice',
    text: `NOTICE TO TENANT
{{NAME}}
{{ADDR}}

Ref: {{REF}}/2026                                    Date: {{DATE}}

Dear Sir/Madam,

This notice is issued under clause 7 of your rent agreement dated {{DATE2}} in respect of the premises at {{ADDR}}.

1. Your monthly rent of Rs. {{AMT}} is due on or before the 5th day of every month.
2. Payment received after the 10th of the month attracts a late fee of Rs. {{AMT2}}.
3. The security deposit of Rs. {{AMT3}} will be refunded within {{DAYS}} days of your handing over vacant possession, after deduction of unpaid rent or damage.
4. If you wish to vacate, you must give {{DAYS}} days written notice to this office.
5. If the rent remains unpaid for {{DAYS2}} days, the agreement may be terminated and proceedings for eviction may be started.

You are requested to clear the outstanding amount immediately to avoid further action.

For {{LANDLORD}}
Authorised Signatory
{{PHONE}}`
  },
  {
    id: 'rent-02', class: 'rent', register: 'registered lease deed',
    text: `RENT AGREEMENT
This deed of lease is made on {{DATE}} between {{NAME}} son of Shri {{NAME2}}, resident of {{ADDR}} (hereinafter called the LESSOR) and {{NAME3}}, resident of {{CITY}} (hereinafter called the LESSEE).

WHEREAS the Lessor is the owner of the premises bearing Flat No. {{FLAT}}, {{ADDR}}, and has agreed to let out the same to the Lessee on the following terms.

NOW THIS DEED WITNESSETH AS FOLLOWS:
1. The tenancy shall be for a period of 11 months commencing from {{DATE2}} and ending on {{DATE3}}.
2. The Lessee shall pay a monthly rent of Rs. {{AMT}}, payable in advance on or before the 7th of each English calendar month.
3. The Lessee shall pay an interest free security deposit of Rs. {{AMT3}}, refundable at the time of vacating the premises after deduction of arrears.
4. Electricity and water charges shall be borne by the Lessee as per actual bills.
5. The Lessee shall not sub-let the premises or make any structural alteration without the written consent of the Lessor.
6. Either party may terminate this agreement by giving {{DAYS}} days notice in writing.

IN WITNESS WHEREOF the parties have signed this agreement on the date first mentioned above.

LESSOR                                        LESSEE
Witness 1: ____________________               Witness 2: ____________________`
  },
  {
    id: 'rent-03', class: 'rent', register: 'advocate letter',
    text: `{{NAME}}
ADVOCATE
Chamber No. {{FLAT}}, District Court, {{CITY}}
{{PHONE}}

Ref: {{REF}}                                              Dated: {{DATE}}

To,
{{NAME2}}
{{ADDR}}

SUBJECT: NOTICE OF TERMINATION OF TENANCY AND DEMAND FOR VACANT POSSESSION

Under instructions from my client, {{NAME3}}, the owner of the property situated at {{ADDR}}, I hereby serve upon you the following notice:

1. That you are a tenant in respect of the said premises at a monthly rent of Rs. {{AMT}}.
2. That you have failed to pay the rent for the months of {{MONTHS}}, amounting to Rs. {{AMT2}}.
3. That notwithstanding repeated demands you have neither paid the arrears nor vacated the premises.
4. That you are hereby called upon to pay the said amount of Rs. {{AMT2}} within {{DAYS}} days of receipt of this notice and to hand over vacant and peaceful possession of the premises.
5. That in default of compliance, my client shall be constrained to institute legal proceedings against you at your risk as to costs, and to claim damages for use and occupation at Rs. {{AMT4}} per month.

A copy of this notice is retained in my office for record.

Yours faithfully,
{{NAME}}`
  },
  {
    id: 'rent-04', class: 'rent', register: 'small landlord hinglish',
    text: `Rent reminder - flat {{FLAT}}, {{CITY}}

Hello {{NAME}} ji,

Aapka is mahine ka kiraya Rs. {{AMT}} abhi tak nahi aaya. Rent {{DATE}} ko due tha aur aaj {{DATE2}} ho gaya.

Rules ke hisaab se 10 tarikh ke baad Rs. {{AMT2}} late fees lagegi. Deposit Rs. {{AMT3}} hai jo vacate karte waqt {{DAYS}} din me refund hoga, bijli bill aur kisi damage ko chhod kar.

Agar aap {{DATE3}} tak shift ho rahe ho to {{DAYS}} din ka written notice de dena, warna ek mahine ka rent lagega.

Maintenance ka bill alag se bhej raha hoon. UPI se payment kar sakte ho, receipt bhej dunga.

Dhanyavaad,
{{NAME2}}
{{PHONE}}`
  },
  {
    id: 'rent-05', class: 'rent', register: 'society maintenance',
    text: `{{SOCIETY}} CO-OPERATIVE HOUSING SOCIETY LTD.
Regd. No. {{REF}}, {{CITY}}

NOTICE TO MEMBER

To,
{{NAME}}
Flat No. {{FLAT}}, {{ADDR}}

Date: {{DATE}}

Sub: Outstanding maintenance charges and interest thereon

Dear Member,

Records show that the maintenance charges for the period {{MONTHS}} remain unpaid, amounting to Rs. {{AMT}}.

As per bye-law No. 43 of the society, interest at 21 per cent per annum is payable on arrears. The interest computed up to {{DATE2}} is Rs. {{AMT2}}.

You are hereby requested to pay Rs. {{AMT3}} within {{DAYS}} days from the date of this notice, failing which the society shall be constrained to disconnect common services and to refer the matter to the managing committee for legal action under the Maharashtra Co-operative Societies Act.

Payment may be made by cheque in favour of {{SOCIETY}} or by NEFT to A/c {{ACCT}}, IFSC {{IFSC}}.

Secretary
{{SOCIETY}}`
  },
  {
    id: 'rent-06', class: 'rent', register: 'leave and licence',
    text: `LEAVE AND LICENCE AGREEMENT

This agreement is made at {{CITY}} on {{DATE}} between {{NAME}}, hereinafter referred to as the LICENSOR, and {{NAME2}}, hereinafter referred to as the LICENSEE.

The Licensor is the owner of the residential flat bearing No. {{FLAT}} situated at {{ADDR}} and has agreed to grant a licence to use the said flat on the following terms and conditions:

1. The licence shall be valid for a period of {{MONTHS2}} months from {{DATE2}}.
2. The licensee shall pay licence fees of Rs. {{AMT}} per month, exclusive of electricity and water charges.
3. The licensee shall deposit an interest free refundable security amount of Rs. {{AMT3}} with the licensor.
4. The licensee shall use the premises for residential purposes only and shall not carry on any business therein.
5. The licensee shall not create any tenancy rights in the said premises.
6. Either party may revoke this licence by giving {{DAYS}} days prior written notice.
7. On expiry or revocation the licensee shall hand over vacant possession along with all keys.

Stamp duty and registration charges shall be borne equally by both parties.

LICENSOR                                      LICENSEE
Name: {{NAME}}                                Name: {{NAME2}}
PAN: {{PAN}}                                  PAN: {{PAN2}}`
  },
  {
    id: 'rent-07', class: 'rent', register: 'rent increase',
    text: `{{NAME}}
{{ADDR}}
{{PHONE}}

{{DATE}}

Dear {{NAME2}},

Please refer to the rent agreement dated {{DATE2}} for the premises at {{ADDR}}.

As per clause 4 of the said agreement, the rent is subject to an increase of 10 per cent on completion of each block of eleven months. Accordingly, your monthly rent stands revised from Rs. {{AMT}} to Rs. {{AMT2}} with effect from {{DATE3}}.

The security deposit remains unchanged at Rs. {{AMT3}}. The revised amount may be paid by the 5th of each month by bank transfer to A/c {{ACCT}}, IFSC {{IFSC}}, or by UPI.

Please note that the water charges of Rs. {{AMT4}} per month are payable in addition, as before. Kindly acknowledge receipt of this letter.

Thanking you,
{{NAME}}
Owner`
  },
  {
    id: 'rent-08', class: 'rent', register: 'eviction on grounds',
    text: `OFFICE OF THE RENT CONTROLLER
{{CITY}} DISTRICT

Case No. {{REF}}

{{NAME}}                                                            ... Petitioner
{{ADDR}}

versus

{{NAME2}}                                                           ... Respondent
{{ADDR}}

ORDER OF EVICTION

The petitioner has filed an application under Section 14 of the Rent Control Act seeking eviction of the respondent from the premises at {{ADDR}} on the ground of bona fide requirement and non-payment of rent.

The respondent was served with notice dated {{DATE}} and appeared through counsel. The evidence on record establishes that the respondent has neither paid nor tendered the arrears of Rs. {{AMT2}} within the period prescribed.

The respondent is accordingly directed to vacate the premises within {{DAYS}} days from the date of this order and to pay the arrears of Rs. {{AMT2}} together with costs of Rs. {{AMT3}}.

In default, the petitioner shall be entitled to take possession through the process of the court.

Dated: {{DATE2}}

Rent Controller
{{CITY}}`
  },
  {
    id: 'rent-09', class: 'rent', register: 'landlord reply repairs',
    text: `{{NAME}}
{{ADDR}}
{{PHONE}}

Date: {{DATE}}

To,
{{NAME2}}
{{ADDR}}

Subject: Your letter dated {{DATE2}} regarding repairs and deduction of rent

Dear Sir,

I have received your letter requesting repairs to the bathroom ceiling and seeking to deduct Rs. {{AMT}} from the rent for the month of {{MONTHS}}.

The rent agreement dated {{DATE3}} places the obligation of day to day maintenance on the tenant, while structural repairs remain with the owner. The leakage described in your letter is not structural in nature.

However, without prejudice to my rights, I am willing to arrange a plumber and a mason on {{DATE4}}. You are requested to make the flat available on that day and to pay the arrears of Rs. {{AMT2}} for {{MONTHS2}} which remain outstanding.

Any deduction from rent without my written consent will be treated as default under clause 9 of the agreement and will attract the late payment charge of Rs. {{AMT3}}.

Yours faithfully,
{{NAME}}`
  },
  {
    id: 'rent-10', class: 'rent', register: 'rent receipt and demand',
    text: `{{NAME}}
{{ADDR}}

RECEIPT CUM DEMAND

Received with thanks from {{NAME2}} the sum of Rs. {{AMT}} towards rent for the month of {{MONTHS}} for the premises at {{ADDR}}.

Balance for the period {{MONTHS2}} remains outstanding as under:

  Rent Rs. {{AMT2}}
  Water charges Rs. {{AMT3}}
  Electricity share Rs. {{AMT4}}
  Late payment charge Rs. {{AMT5}}

Total outstanding: Rs. {{AMT6}}

Kindly clear the above within {{DAYS}} days, that is on or before {{DATE}}, to avoid disconnection of water supply and further charges.

Deposit held: Rs. {{AMT3}}. The deposit will be refunded within {{DAYS2}} days of vacating the flat after adjusting dues.

{{NAME}}
Landlord
{{PHONE}}`
  },

  /* ---------------------------------------------------------------- bank */
  {
    id: 'bank-01', class: 'bank', register: 'loan default notice',
    text: `{{BANK}}
{{BRANCH}} BRANCH, {{CITY}}
IFSC {{IFSC}}

Ref: {{REF}}/ADV/2026                                    Date: {{DATE}}

To,
{{NAME}}
{{ADDR}}

NOTICE UNDER SECTION 13(2) OF THE SECURITIES AND RECONSTRUCTION OF FINANCIAL ASSETS AND ENFORCEMENT OF SECURITY INTEREST ACT, 2002

Dear Sir/Madam,

The account bearing No. {{ACCT}} availed by you has been classified as a Non Performing Asset on {{DATE2}} in accordance with the directions of the Reserve Bank of India.

The total amount outstanding as on {{DATE3}} is Rs. {{AMT}}, comprising principal of Rs. {{AMT2}} and interest of Rs. {{AMT3}} together with further interest and charges.

You are hereby called upon to repay the entire outstanding amount within 60 days from the date of this notice, failing which the Bank shall be entitled to take possession of the secured assets described in the schedule below and to sell them to realise the dues, without further reference to you.

SCHEDULE OF SECURED ASSETS
All that piece and parcel of immovable property situated at {{ADDR}}, admeasuring {{SQFT}} sq ft, standing in the name of {{NAME}}.

This notice is issued without prejudice to the Bank's other rights and remedies.

Authorised Officer
{{BANK}}
{{PHONE}}`
  },
  {
    id: 'bank-02', class: 'bank', register: 'kyc notice',
    text: `{{BANK}}
Customer Service Department
{{CITY}}

Date: {{DATE}}

Dear {{NAME}},

Sub: Updation of KYC details in account No. {{ACCT}}

As per the Master Direction on Know Your Customer issued by the Reserve Bank of India, we are required to keep your records up to date. Our records show that the following details have not been updated since {{DATE2}}:

  - Registered mobile number
  - Proof of address
  - Photograph
  - PAN

You are requested to submit self-attested copies of any one of the following as proof of address: Aadhaar, passport, electricity bill not older than two months, or rent agreement, along with a recent photograph.

Please visit your home branch at {{BRANCH}}, {{CITY}}, or update the details through internet banking, on or before {{DATE3}}.

In case the details are not updated by that date, the account will be temporarily blocked for debit transactions as per regulatory requirements. Credit transactions and interest credit will continue.

For assistance call {{PHONE}} or write to {{EMAIL}}.

Yours sincerely,
Branch Manager
{{BANK}}, {{BRANCH}} Branch`
  },
  {
    id: 'bank-03', class: 'bank', register: 'statement cover',
    text: `{{BANK}}
Statement of Account

Account Number: {{ACCT}}
Account Type: Savings Bank
Branch: {{BRANCH}}, {{CITY}}
IFSC: {{IFSC}}
Statement Period: {{DATE}} to {{DATE2}}
Customer Name: {{NAME}}
Customer ID: {{REF}}

Dear Customer,

Please find enclosed the statement of account for the period mentioned above.

Summary for the period:
  Opening balance            Rs. {{AMT}}
  Total credits              Rs. {{AMT2}}
  Total debits               Rs. {{AMT3}}
  Closing balance            Rs. {{AMT4}}
  Minimum balance maintained Rs. {{AMT5}}

Charges levied during the period:
  SMS alert charges          Rs. {{AMT6}}
  Debit card annual fee      Rs. {{AMT7}}
  Average monthly balance non-maintenance Rs. {{AMT8}}

If you notice any discrepancy, please write to us within 30 days of the statement date at {{EMAIL}}, quoting your account number. Discrepancies reported after this period may not be entertained.

This is a system generated statement and does not require signature.

{{BANK}}`
  },
  {
    id: 'bank-04', class: 'bank', register: 'cheque dishonour',
    text: `{{BANK}}
{{BRANCH}} BRANCH

MEMORANDUM OF RETURN
Date: {{DATE}}

Drawer: {{NAME}}
Account No.: {{ACCT}}
Cheque No.: {{REF}}
Cheque Date: {{DATE2}}
Amount: Rs. {{AMT}}
Beneficiary: {{NAME2}}

RETURN REASON: 21 - Funds insufficient

Dear Sir/Madam,

The above instrument presented for clearing has been returned unpaid by the drawee branch for the reason indicated above.

Return charges of Rs. {{AMT2}} have been debited to your account {{ACCT}} as per the schedule of charges.

Please note that dishonour of a cheque for insufficiency of funds attracts proceedings under Section 138 of the Negotiable Instruments Act, 1881. The payee is entitled to issue a demand notice within 30 days of receiving intimation of dishonour, and you are liable to make payment within 15 days of receipt of such notice, failing which a complaint may be filed before the competent court.

Kindly ensure sufficient balance in the account before presenting any instrument.

Authorised Signatory
{{BANK}}`
  },
  {
    id: 'bank-05', class: 'bank', register: 'credit card reminder',
    text: `{{BANK}} CARDS
Credit Card Statement Summary

Card Number: XXXX XXXX XXXX {{LAST4}}
Cardholder: {{NAME}}
Statement Date: {{DATE}}
Payment Due Date: {{DATE2}}
Total Amount Due: Rs. {{AMT}}
Minimum Amount Due: Rs. {{AMT2}}

Dear {{NAME}},

Your payment of Rs. {{AMT}} is due on or before {{DATE2}}. If payment is not received by the due date, the following will apply:

  - Late payment fee of Rs. {{AMT3}}
  - Interest at 3.5 per cent per month on the outstanding amount from the transaction date
  - Reporting of the default to credit information companies, which may affect your credit score and your ability to obtain credit in future

To avoid these charges, please pay at least the minimum amount due before the due date. Payment can be made through UPI, net banking, or NEFT to A/c {{ACCT}}, IFSC {{IFSC}}.

If you have already made the payment, please ignore this communication and share the transaction reference with us at {{EMAIL}}.

{{BANK}} Cards`
  },
  {
    id: 'bank-06', class: 'bank', register: 'fixed deposit advice',
    text: `{{BANK}}
{{BRANCH}} BRANCH, {{CITY}}

FIXED DEPOSIT MATURITY ADVICE

Deposit Receipt No.: {{REF}}
Depositor: {{NAME}}
Deposit Amount: Rs. {{AMT}}
Date of Deposit: {{DATE}}
Rate of Interest: 7.25 per cent per annum
Maturity Date: {{DATE2}}
Maturity Amount: Rs. {{AMT2}}
Interest Payable: Rs. {{AMT3}}

Dear Depositor,

Your above deposit is due for maturity on {{DATE2}}.

You are requested to intimate us by {{DATE3}} whether you wish to:
  (a) renew the deposit for a further period,
  (b) receive the maturity proceeds by credit to account {{ACCT}}, or
  (c) obtain a demand draft in your favour.

In the absence of instructions, the deposit will be automatically renewed for a period equal to the original term at the rate of interest prevailing on the date of maturity, which may be lower than the contracted rate.

Please note that interest is subject to tax deducted at source under Section 194A of the Income Tax Act where applicable. Form 15G or 15H may be submitted if you are eligible.

Yours faithfully,
Branch Manager
{{BANK}}`
  },
  {
    id: 'bank-07', class: 'bank', register: 'sanction letter',
    text: `{{BANK}}
Loan Processing Centre
{{CITY}}

Ref: {{REF}}                                              Date: {{DATE}}

To,
{{NAME}}
{{ADDR}}

SANCTION LETTER - HOME LOAN

Dear Sir/Madam,

We are pleased to inform you that your application for a housing loan has been sanctioned subject to the following terms and conditions:

  Loan amount sanctioned     Rs. {{AMT}}
  Purpose                    Purchase of residential property at {{ADDR}}
  Tenure                     {{MONTHS2}} months
  Rate of interest           8.65 per cent per annum, floating
  EMI                        Rs. {{AMT2}}
  First EMI due date         {{DATE2}}
  Processing fee             Rs. {{AMT3}}, inclusive of GST
  Security                   Equitable mortgage of the said property

The sanction is valid for a period of 90 days from the date of this letter, within which the disbursement must be availed and the mortgage created.

Disbursement is subject to submission of the following documents: original sale deed, encumbrance certificate for the last 13 years, approved building plan, and proof of own contribution of Rs. {{AMT4}}.

This sanction may be withdrawn if any of the information furnished in the application is found to be incorrect.

Yours faithfully,
{{NAME2}}
Branch Manager`
  },
  {
    id: 'bank-08', class: 'bank', register: 'inoperative account',
    text: `{{BANK}}
{{CITY}}

NOTICE TO ACCOUNT HOLDERS

Date: {{DATE}}

This notice is issued for the attention of account holders of {{BANK}} whose accounts have remained inoperative for more than two years.

The account of {{NAME}}, bearing No. {{ACCT}}, maintained at the {{BRANCH}} branch, has not recorded any customer initiated transaction since {{DATE2}}.

As per the Reserve Bank of India (Unclaimed Deposits) directions, accounts which remain inoperative for ten years are transferred to the Depositor Education and Awareness Fund, after which the bank is released from the obligation to pay interest.

Holders of the above account are requested to activate the account by making a transaction at the branch or through internet banking, or by submitting a written request to the branch manager, on or before {{DATE3}}.

In case the account holder is deceased, the legal heirs are requested to submit a death certificate and succession documents for settlement of the balance of Rs. {{AMT}}.

For queries, contact the branch at {{PHONE}}.

{{BANK}}`
  },
  {
    id: 'bank-09', class: 'bank', register: 'gold loan auction',
    text: `{{BANK}}
{{BRANCH}} BRANCH, {{CITY}}

NOTICE OF AUCTION OF PLEDGED GOLD

Loan Account No.: {{ACCT}}
Borrower: {{NAME}}
Date of Notice: {{DATE}}

Dear Sir/Madam,

You had availed a gold loan of Rs. {{AMT}} against the pledge of {{GRAMS}} grams of gold ornaments on {{DATE2}}.

The amount due as on the date of this notice is Rs. {{AMT2}}, being principal of Rs. {{AMT3}} and interest of Rs. {{AMT4}}.

Despite reminders you have not regularised the account. Accordingly, notice is hereby given that the pledged articles will be sold by public auction on {{DATE3}} at {{ADDR}} if the dues are not paid in full on or before {{DATE4}}.

You are entitled to redeem the articles at any time before the sale by paying the entire dues together with incidental charges. You may also request a settlement proposal in writing to the branch manager.

A shortfall, if any, after the auction shall be recoverable from you, and any surplus shall be refunded to you.

Authorised Officer
{{BANK}}`
  },
  {
    id: 'bank-10', class: 'bank', register: 'revised charges',
    text: `{{BANK}}
Retail Banking Operations
{{CITY}}

Date: {{DATE}}

Dear Customer,

Sub: Revision in service charges with effect from {{DATE2}}

We refer to the schedule of charges applicable to your account No. {{ACCT}}.

The following charges stand revised:

  Cash deposit beyond 5 free transactions per month    Rs. {{AMT}} per transaction (earlier nil)
  Replacement of debit card                           Rs. {{AMT2}} (earlier Rs. {{AMT3}})
  Cheque book of 50 leaves                             Rs. {{AMT4}} (earlier free)
  Duplicate statement                                  Rs. {{AMT5}} per page

No charge is levied on basic savings bank deposit accounts, accounts opened under the Pradhan Mantri Jan Dhan Yojana, and accounts held by senior citizens for cash deposits at the branch.

If you do not agree with the revision, you may close the account at any branch without any closure charge, on or before {{DATE3}}, by submitting a written request.

The revised schedule is available at {{BRANCH}} branch and on our website.

{{BANK}}`
  }
];
