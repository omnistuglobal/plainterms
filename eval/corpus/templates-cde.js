'use strict';
/* Government, hospital and "none of these" templates. Same rules as
   templates-ab.js: one template = one document family, split by template. */

module.exports = [
  /* --------------------------------------------------------------- govt */
  {
    id: 'govt-01', class: 'govt', register: 'income tax intimation',
    text: `GOVERNMENT OF INDIA
INCOME TAX DEPARTMENT
CENTRALIZED PROCESSING CENTRE, BENGALURU

Intimation No.: {{REF}}
Assessment Year: 2026-27
PAN: {{PAN}}
Name: {{NAME}}
Date: {{DATE}}

INTIMATION UNDER SECTION 143(1) OF THE INCOME TAX ACT, 1961

Dear Taxpayer,

The return of income filed by you on {{DATE2}} for the assessment year 2026-27 has been processed under section 143(1) of the Income Tax Act, 1961.

Summary of the processing:
  Total income as returned        Rs. {{AMT}}
  Total income as assessed        Rs. {{AMT2}}
  Tax payable on assessed income  Rs. {{AMT3}}
  TDS and TCS credit allowed      Rs. {{AMT4}}
  Advance tax and self assessment Rs. {{AMT5}}
  Refund due                      Rs. {{AMT6}}
  Interest under section 234B     Rs. {{AMT7}}

The demand of Rs. {{AMT8}} is payable within 30 days of the date of this intimation. Payment may be made through the e-filing portal by selecting e-Pay Tax.

If you believe the adjustment is incorrect, you may file a rectification request under section 154 or a response under section 139(9) as applicable, within the time allowed, through the e-filing portal.

This is a system generated intimation. No signature is required.

Centralized Processing Centre
Income Tax Department`
  },
  {
    id: 'govt-02', class: 'govt', register: 'municipal property tax',
    text: `{{MUNICIPAL}} MUNICIPAL CORPORATION
PROPERTY TAX DEPARTMENT
{{CITY}}

Property Tax Demand Notice

Ward No.: {{WARD}}
Property No.: {{REF}}
Owner: {{NAME}}
Address of property: {{ADDR}}
Assessment Year: 2026-27
Notice Date: {{DATE}}

Dear Property Owner,

The property tax payable in respect of the above property has been assessed as follows:

  Annual rateable value      Rs. {{AMT}}
  General tax at 12 per cent Rs. {{AMT2}}
  Water benefit tax          Rs. {{AMT3}}
  Sewerage benefit tax       Rs. {{AMT4}}
  Street light tax           Rs. {{AMT5}}
  Total payable              Rs. {{AMT6}}
  Rebate if paid by {{DATE2}}  Rs. {{AMT7}}
  Arrears for earlier years  Rs. {{AMT8}}

Please note that a rebate of 5 per cent is admissible on payment of the current demand on or before {{DATE2}}. Payment after that date will attract interest at 1.25 per cent per month on the outstanding amount.

If the amount remains unpaid for more than two years, the Corporation is empowered under Section 143 of the Municipal Corporation Act to attach and auction the property.

Objections, if any, must be filed in writing before the Assistant Assessor and Collector within 30 days of receipt of this notice, with supporting documents.

Commissioner
{{MUNICIPAL}} Municipal Corporation`
  },
  {
    id: 'govt-03', class: 'govt', register: 'gst show cause',
    text: `GOVERNMENT OF INDIA
GOODS AND SERVICES TAX
OFFICE OF THE ASSISTANT COMMISSIONER, {{CITY}}

Reference No.: {{REF}}                                   Date: {{DATE}}

To,
{{NAME}}
GSTIN: {{GSTIN}}
{{ADDR}}

NOTICE FOR INTIMATION OF DISCREPANCY IN RETURNS - FORM GST ASMT-10

Whereas the return in FORM GSTR-3B filed by you for the tax period {{MONTHS}} has been scrutinised and the following discrepancies have been noticed:

  Tax payable as per returns          Rs. {{AMT}}
  Tax paid as per returns             Rs. {{AMT2}}
  Input tax credit claimed            Rs. {{AMT3}}
  Discrepancy in input tax credit     Rs. {{AMT4}}
  Interest payable under section 50   Rs. {{AMT5}}

You are hereby informed of the said discrepancies and are directed to either accept the discrepancies and pay the amount of tax and interest within 30 days of the receipt of this notice, or to explain the reasons for the discrepancies by filing FORM GST ASMT-11 within 7 days of receipt of this notice.

In case no reply is received within the stipulated period, the discrepancies shall be treated as accepted and an order shall be passed under section 73 of the Central Goods and Services Tax Act, 2017, which may include penalty.

This notice is issued without prejudice to any other action that may be taken under the Act.

Assistant Commissioner
CGST Division {{CITY}}`
  },
  {
    id: 'govt-04', class: 'govt', register: 'ration card notice',
    text: `{{STATE}} GOVERNMENT
DEPARTMENT OF FOOD AND PUBLIC DISTRIBUTION
OFFICE OF THE TALUKA SUPPLY OFFICER, {{CITY}}

Ration Card No.: {{REF}}
Category: Priority Household
Card Holder: {{NAME}}
Address: {{ADDR}}
Date: {{DATE}}

NOTICE - VERIFICATION OF ENTITLEMENT UNDER THE NATIONAL FOOD SECURITY ACT

Under the provisions of the National Food Security Act, 2013 and the rules made thereunder, all ration cards are subject to periodic verification of eligibility.

You are hereby informed that your household has been selected for verification. You are directed to appear in person at the office of the Taluka Supply Officer, {{CITY}}, along with the following documents, on or before {{DATE2}}:

  1. Aadhaar card of all adult members
  2. Proof of residence, not older than three months
  3. Bank passbook in the name of the eldest female member
  4. Income certificate issued by the Tehsildar

Failure to appear for verification by the date mentioned above will result in suspension of the card, and the household will not be entitled to receive subsidised foodgrain from the fair price shop attached to your card.

If any member has died or the family has shifted, the same must be reported in writing to this office within 30 days.

Taluka Supply Officer
{{CITY}}`
  },
  {
    id: 'govt-05', class: 'govt', register: 'revenue land notice',
    text: `OFFICE OF THE TEHSILDAR
{{CITY}} TEHSIL, {{STATE}}

Khasra No.: {{REF}}
Khata No.: {{KHATA}}
Village: {{VILLAGE}}
Date: {{DATE}}

NOTICE TO RECORD HOLDER

To,
{{NAME}}
{{ADDR}}

Sub: Mutation proceedings in respect of land described above

It is to inform you that an application has been filed by {{NAME2}} for mutation of the land bearing Khasra No. {{REF}} in village {{VILLAGE}}, on the basis of a sale deed dated {{DATE2}}.

You are hereby given notice that the hearing of the said application is fixed on {{DATE3}} at 11:00 am in the office of the undersigned. You are directed to appear either in person or through an authorised representative on the said date, with the following:

  - Certified copy of the sale deed
  - Jamabandi record for the last three years
  - Identity proof and an affidavit

In case you fail to appear on the date fixed, the proceedings will be decided ex parte on the basis of the record available.

Any objection to the mutation must be filed in writing before the date of hearing, failing which it may not be considered.

Tehsildar
{{CITY}} Tehsil`
  },
  {
    id: 'govt-06', class: 'govt', register: 'electricity disconnection',
    text: `{{DISCOM}}
{{CITY}} DIVISION

Electricity Supply Code Notice

Consumer No.: {{ACCT}}
Consumer Name: {{NAME}}
Supply Address: {{ADDR}}
Connection Type: Domestic
Date of Notice: {{DATE}}

NOTICE FOR DISCONNECTION OF SUPPLY ON ACCOUNT OF NON PAYMENT

Dear Consumer,

As per the records of the licensee, the following amounts are outstanding against the above connection:

  Current bill for {{MONTHS}}        Rs. {{AMT}}
  Arrears of previous bills        Rs. {{AMT2}}
  Late payment surcharge           Rs. {{AMT3}}
  Total due                        Rs. {{AMT4}}

Despite issue of a previous reminder on {{DATE2}}, the amount remains unpaid.

You are hereby called upon to pay the total amount of Rs. {{AMT4}} within 15 days of receipt of this notice, failing which the supply to the above premises shall be disconnected without further notice, as provided under Clause 12 of the Electricity Supply Code.

If you have a grievance regarding the billed amount, you may file a complaint before the Consumer Grievance Redressal Forum, {{CITY}}, before the due date. Filing a complaint does not by itself stay the disconnection.

Reconnection after disconnection shall be subject to payment of dues and a reconnection charge of Rs. {{AMT5}}.

Assistant Executive Engineer
{{DISCOM}}, {{CITY}}`
  },
  {
    id: 'govt-07', class: 'govt', register: 'passport deficiency',
    text: `GOVERNMENT OF INDIA
MINISTRY OF EXTERNAL AFFAIRS
REGIONAL PASSPORT OFFICE, {{CITY}}

File No.: {{REF}}
Application No.: {{ACCT}}
Applicant: {{NAME}}
Date: {{DATE}}

NOTICE FOR SUBMISSION OF ADDITIONAL DOCUMENTS

Your application for a passport received on {{DATE2}} has been examined and the following deficiencies have been observed:

  1. The date of birth entry in the school leaving certificate does not match the entry in the birth certificate.
  2. The address proof submitted is in the name of a person who is not listed as a family member in the ration card.
  3. The affidavit regarding non-availability of the birth certificate is not attested by a first class magistrate.

You are hereby directed to submit the corrected documents at the Regional Passport Office, {{CITY}}, between 9:30 am and 1:00 pm on any working day, on or before {{DATE3}}, quoting the file number mentioned above.

In the event the deficiencies are not rectified within the period specified, the application shall be treated as closed and the fee already paid shall stand forfeited. A fresh application will then be required.

Please note that this office does not entertain representations through intermediaries.

Passport Officer
Regional Passport Office, {{CITY}}`
  },
  {
    id: 'govt-08', class: 'govt', register: 'scheme circular',
    text: `{{STATE}} GOVERNMENT
DEPARTMENT OF AGRICULTURE AND FARMERS WELFARE

Circular No.: {{REF}}
Dated: {{DATE}}

To,
All District Collectors
{{STATE}}

Sub: Enrollment under the Farmer Income Support Scheme for the year 2026-27

It has been decided to extend the benefit of the income support scheme to all eligible small and marginal farmers holding up to two hectares of cultivable land.

The following instructions are issued for immediate compliance:

1. Enrollment camps shall be held in each block between {{DATE2}} and {{DATE3}}.
2. Beneficiaries must carry their Aadhaar card, land record extract issued after {{DATE4}}, and a bank account linked to Aadhaar.
3. Field officers shall verify that the land holding does not exceed two hectares, and shall reject applications where the applicant is a government employee or an income tax payer.
4. The last date for submission of applications is {{DATE5}}. No application shall be accepted after that date for the current financial year.
5. Progress reports shall be submitted to the Directorate by the 5th of every month.

Any deviation from these instructions shall be viewed seriously.

By order of the Governor of {{STATE}}

Principal Secretary
Department of Agriculture and Farmers Welfare`
  },
  {
    id: 'govt-09', class: 'govt', register: 'water bill arrears',
    text: `{{MUNICIPAL}} JAL BOARD
WATER BILL ARREARS NOTICE
{{CITY}}

Connection No.: {{ACCT}}
Consumer: {{NAME}}
Premises: {{ADDR}}
Billing Period: {{MONTHS}}
Notice Date: {{DATE}}

Dear Consumer,

Your water charges for the above period have not been paid.

  Water charges              Rs. {{AMT}}
  Sewerage charges           Rs. {{AMT2}}
  Meter rent                 Rs. {{AMT3}}
  Surcharge for late payment Rs. {{AMT4}}
  Total outstanding          Rs. {{AMT5}}

You are requested to pay the outstanding amount within 15 days of the date of this notice at any {{MUNICIPAL}} Jal Board counter or online, quoting the connection number.

If the amount is not paid within the said period, the Board shall proceed to disconnect the water connection under Section 174 of the Municipal Corporation Act, and the connection will be restored only after payment of all dues along with a restoration charge of Rs. {{AMT6}}.

In case the premises has been sold or is unoccupied, please intimate the Board in writing with supporting documents within 30 days so that the connection can be transferred or sealed.

Deputy General Manager (Revenue)
{{MUNICIPAL}} Jal Board`
  },
  {
    id: 'govt-10', class: 'govt', register: 'labour epfo notice',
    text: `EMPLOYEES PROVIDENT FUND ORGANISATION
MINISTRY OF LABOUR AND EMPLOYMENT
REGIONAL OFFICE, {{CITY}}

No.: {{REF}}                                              Date: {{DATE}}

To,
{{NAME}}
{{ADDR}}
Establishment Code: {{ACCT}}

NOTICE UNDER SECTION 7A OF THE EMPLOYEES PROVIDENT FUND AND MISCELLANEOUS PROVISIONS ACT, 1952

Whereas your establishment has failed to remit provident fund contributions for the months of {{MONTHS}}, and the dues assessed are Rs. {{AMT}} together with interest of Rs. {{AMT2}} and damages of Rs. {{AMT3}};

And whereas the notice of hearing issued earlier on {{DATE2}} was returned undelivered;

You are hereby directed to appear before the undersigned on {{DATE3}} at 11:30 am along with the following records: wage registers for the period, attendance registers, bank statements of the establishment, and challans of remittances made.

In case you fail to appear, the inquiry shall proceed ex parte and an order shall be passed on the basis of the records available with this office. The order shall be enforceable as a decree of a civil court.

This notice is issued without prejudice to the initiation of prosecution under section 14 of the Act.

Regional Provident Fund Commissioner
{{CITY}}`
  },

  /* ------------------------------------------------------------ hospital */
  {
    id: 'hosp-01', class: 'hospital', register: 'discharge summary',
    text: `{{HOSP}}
Department of General Medicine
{{CITY}}

DISCHARGE SUMMARY

Patient Name: {{NAME}}                    IP No.: {{ACCT}}
Age/Sex: {{AGE}} / Male                   Ward: {{WARD}}
Date of Admission: {{DATE}}               Date of Discharge: {{DATE2}}
Consultant: Dr. {{DOC}}
Diagnosis: Acute exacerbation of bronchial asthma with lower respiratory tract infection

Presenting complaints: Breathlessness for three days, cough with expectoration, and low grade fever.

Course in hospital: The patient was admitted through the emergency department and started on intravenous antibiotics, nebulisation with salbutamol and ipratropium, and supplemental oxygen. Chest radiograph showed bilateral lower zone opacities. Total leucocyte count was {{COUNT}}. The patient improved symptomatically over {{DAYS}} days.

Investigations: Haemoglobin {{HB}} g/dL, total leucocyte count {{COUNT}}, blood urea {{UREA}} mg/dL, serum creatinine {{CREAT}} mg/dL, chest radiograph as above.

Treatment given: Injection ceftriaxone 1 g twice daily for {{DAYS}} days, nebulisation six hourly, oral prednisolone 40 mg once daily for five days.

Condition at discharge: Afebrile, saturation 97 per cent on room air, able to walk without support.

Advice on discharge:
  1. Tablet azithromycin 500 mg once daily for 3 days.
  2. Inhaler budesonide-formoterol two puffs twice daily, to be continued.
  3. Review in the medicine OPD on {{DATE3}} with this summary and all reports.
  4. Get a pulmonary function test done before the review.
  5. Return immediately if breathlessness increases, fever recurs, or there is chest pain.

Diet: Diabetic diet. Avoid cold drinks and dust.

Dr. {{DOC}}
Consultant Physician
{{HOSP}}`
  },
  {
    id: 'hosp-02', class: 'hospital', register: 'hospital bill',
    text: `{{HOSP}}
{{ADDR}}
GSTIN: {{GSTIN}}

FINAL BILL CUM RECEIPT

Bill No.: {{REF}}                          Date: {{DATE}}
Patient: {{NAME}}                          IP No.: {{ACCT}}
Ward / Room: {{WARD}}                      Admission: {{DATE2}}
Discharge: {{DATE3}}                       Consultant: Dr. {{DOC}}
Insurance / TPA: {{INSURER}}               Claim No.: {{CLAIM}}

Charges:
  Room rent, {{DAYS}} days at Rs. {{AMT}} per day      Rs. {{AMT2}}
  Nursing care                                       Rs. {{AMT3}}
  Consultant visit charges                           Rs. {{AMT4}}
  Investigation and laboratory                       Rs. {{AMT5}}
  Pharmacy and consumables                           Rs. {{AMT6}}
  Operation theatre charges                          Rs. {{AMT7}}
  Total                                              Rs. {{AMT8}}
  Less advance received                              Rs. {{AMT9}}
  Balance payable                                    Rs. {{AMT10}}

Amount in words: Rupees {{WORDS}} only.

Please note that the balance amount must be paid before discharge. Discharge summary and original investigation reports will be handed over only after settlement of the account.

Payment may be made by cash, UPI, or card at the billing counter between 9:00 am and 6:00 pm. For insurance claims, the pre-authorisation letter from the TPA must be submitted at the time of admission; reimbursement claims are to be settled by the patient with the insurer.

Billing Officer
{{HOSP}}`
  },
  {
    id: 'hosp-03', class: 'hospital', register: 'opd appointment',
    text: `{{HOSP}}
{{DEPARTMENT}} DEPARTMENT
{{CITY}}

OPD APPOINTMENT SLIP

Patient: {{NAME}}                         UHID: {{ACCT}}
Age / Sex: {{AGE}} / Female               Mobile: {{PHONE}}
Appointment Date: {{DATE}}                Time: 10:30 am
Department: {{DEPARTMENT}}                Consultant: Dr. {{DOC}}
Room No.: {{FLAT}}, {{BLOCK}} Block

Instructions to the patient:
  1. Report at the registration counter 30 minutes before the appointment time.
  2. Carry this slip, the previous prescription, and all investigation reports.
  3. Come fasting if blood tests have been advised. Water may be taken.
  4. Do not discontinue any medicine already prescribed without consulting the doctor.
  5. Attendant is permitted inside the consultation room only if the patient is a minor or requires assistance.

Consultation fee: Rs. {{AMT}}. Payment at the counter or through the hospital app. Follow-up within 15 days is free of charge on production of this slip.

If you are unable to attend, please cancel at least 24 hours in advance on {{PHONE}} so that the slot can be given to another patient.

Hospital timings: OPD 8:00 am to 4:00 pm, Monday to Saturday. Emergency services available 24 hours.

{{HOSP}}`
  },
  {
    id: 'hosp-04', class: 'hospital', register: 'tpa query',
    text: `{{INSURER}} HEALTH INSURANCE TPA
Claims Department
{{CITY}}

Claim No.: {{CLAIM}}
Policy No.: {{REF}}
Insured: {{NAME}}
Hospital: {{HOSP}}
Admission Date: {{DATE}}
Claim Amount: Rs. {{AMT}}
Date of Query: {{DATE2}}

Dear Sir/Madam,

We have received the cashless pre-authorisation request for the above hospitalisation. The request has been kept pending for want of the following documents and clarifications:

  1. Detailed discharge summary, signed and stamped by the treating doctor.
  2. Original investigation reports supporting the diagnosis.
  3. Consultant's certificate stating the reason for admission and the expected length of stay.
  4. Past medical history, specifically whether the patient has been treated for the same condition in the last 12 months.
  5. Confirmation that the treating doctor is not a relative of the insured.

Please submit the above within 7 days of the date of this communication, failing which the request shall be treated as closed and the patient will have to settle the bill directly with the hospital and seek reimbursement.

Reimbursement claims must be submitted within 30 days of discharge along with original bills, discharge summary, and payment receipts. Claims received after this period are liable to be rejected as per policy conditions.

Authorised Signatory
{{INSURER}} Health Insurance TPA`
  },
  {
    id: 'hosp-05', class: 'hospital', register: 'estimate letter',
    text: `{{HOSP}}
{{DEPARTMENT}}
{{CITY}}

ESTIMATE OF HOSPITAL CHARGES AND CONSENT

Patient: {{NAME}}                        IP No.: {{ACCT}}
Age / Sex: {{AGE}} / Male                Date: {{DATE}}
Proposed procedure: {{PROCEDURE}}
Consultant: Dr. {{DOC}}
Expected date of admission: {{DATE2}}
Expected length of stay: {{DAYS}} days

Estimated charges:

  Room rent, {{DAYS}} days                     Rs. {{AMT}}
  Surgeon's fee                               Rs. {{AMT2}}
  Anaesthesia charges                         Rs. {{AMT3}}
  Operation theatre and consumables           Rs. {{AMT4}}
  Investigations and imaging                  Rs. {{AMT5}}
  Pharmacy, implants and disposables          Rs. {{AMT6}}
  Estimated total                             Rs. {{AMT7}}

This is an estimate and not a quotation. The final bill may vary depending on the course of treatment, complications, additional investigations, and the length of stay.

An advance of Rs. {{AMT8}} is payable at the time of admission. The balance must be paid before discharge. The hospital does not accept post dated cheques.

Consent: I have read and understood the above estimate and the nature of the procedure explained to me. I understand that no guarantee has been given regarding the outcome.

Patient / Attendant signature: ____________________     Date: {{DATE}}

For {{HOSP}}
{{NAME2}}, billing department`
  },
  {
    id: 'hosp-06', class: 'hospital', register: 'medical certificate',
    text: `{{HOSP}}
{{ADDR}}

MEDICAL CERTIFICATE

Certificate No.: {{REF}}                   Date: {{DATE}}

This is to certify that {{NAME}}, aged {{AGE}} years, son of Shri {{NAME2}}, residing at {{ADDR}}, was under my treatment from {{DATE2}} to {{DATE3}} for {{CONDITION}}.

He was advised complete rest for {{DAYS}} days with effect from {{DATE2}} and is unfit to attend duty or college during this period.

He was also advised to avoid lifting heavy weights and to attend the orthopaedic OPD for review on {{DATE4}} with the X-ray films.

This certificate is issued on the request of the patient for submission to his employer or educational institution. It is not a certificate of disability and shall not be used for any other purpose.

Dr. {{DOC}}
Reg. No. {{REF2}}
{{DEPARTMENT}}, {{HOSP}}`
  },
  {
    id: 'hosp-07', class: 'hospital', register: 'lab report',
    text: `{{HOSP}}
DEPARTMENT OF LABORATORY MEDICINE
{{CITY}}

LABORATORY REPORT

Patient: {{NAME}}                        UHID: {{ACCT}}
Age / Sex: {{AGE}} / Female              Sample Date: {{DATE}}
Referred by: Dr. {{DOC}}                 Report Date: {{DATE2}}
Sample type: EDTA whole blood, plain serum

Test                        Result        Unit          Reference range
Haemoglobin                  {{HB}}        g/dL          12.0 - 15.0
Total leucocyte count        {{COUNT}}     /cumm         4000 - 10000
Platelet count               {{PLT}}       /cumm         150000 - 410000
Fasting plasma glucose       {{GLU}}       mg/dL         70 - 100
HbA1c                        {{HBA1C}}     per cent      below 5.7
Serum creatinine             {{CREAT}}     mg/dL         0.6 - 1.1
Serum TSH                    {{TSH}}       uIU/mL        0.4 - 4.0
Total cholesterol            {{CHOL}}      mg/dL         below 200

Interpretation: Fasting glucose and HbA1c are above the reference range, suggestive of impaired glucose tolerance. Haemoglobin is below the reference range. All other parameters are within range.

Please correlate with clinical findings. Results are not a diagnosis and must be interpreted by the treating doctor.

Dr. {{DOC2}}
Consultant Pathologist
{{HOSP}}`
  },
  {
    id: 'hosp-08', class: 'hospital', register: 'balance before discharge',
    text: `{{HOSP}}
ACCOUNTS DEPARTMENT
{{ADDR}}

Date: {{DATE}}

To,
{{NAME}}
IP No.: {{ACCT}}
Ward: {{WARD}}

Sub: Outstanding amount against IP No. {{ACCT}}

Dear Sir/Madam,

The patient named above was admitted on {{DATE2}} and the following amounts are outstanding against the account:

  Total charges raised        Rs. {{AMT}}
  Advance received            Rs. {{AMT2}}
  Insurance approved          Rs. {{AMT3}}
  Disallowed by TPA           Rs. {{AMT4}}
  Balance payable             Rs. {{AMT5}}

The insurance company has disallowed Rs. {{AMT4}} of the claim on the ground of non-payable items and room category difference. This amount has to be borne by the patient.

Kindly settle the balance of Rs. {{AMT5}} before the patient is discharged. Please note that discharge summary, original reports and the death certificate, where applicable, will be released only after clearance of dues.

If you wish to discuss the disallowed amount, the hospital insurance desk is available on {{PHONE}} between 10:00 am and 5:00 pm on working days.

Accounts Officer
{{HOSP}}`
  },
  {
    id: 'hosp-09', class: 'hospital', register: 'follow up advice',
    text: `{{HOSP}}
{{DEPARTMENT}}
{{CITY}}

FOLLOW UP ADVICE CUM PRESCRIPTION

Patient: {{NAME}}                        UHID: {{ACCT}}
Date: {{DATE}}                           Consultant: Dr. {{DOC}}
Diagnosis: Type 2 diabetes mellitus with hypertension

Present status: Blood sugar well controlled on current medication. Blood pressure {{BP}} mmHg. No hypoglycaemic episodes reported.

Prescription:
  Tablet metformin 500 mg twice daily after meals
  Tablet telmisartan 40 mg once daily in the morning
  Tablet atorvastatin 10 mg once daily at night for 3 months

Investigations advised:
  Fasting glucose and HbA1c on {{DATE2}}
  Serum creatinine and urine microalbumin on {{DATE2}}
  Lipid profile on {{DATE2}}

Next review: {{DATE3}} in the {{DEPARTMENT}} OPD with the above reports.

Advice:
  1. Continue the same diet. Avoid sugar, fried food and outside food.
  2. Walk for 30 minutes daily.
  3. Check blood pressure at home twice a week and bring the readings.
  4. If you feel giddy, sweaty or confused, take 3 teaspoons of sugar in water and inform the clinic immediately.

Dr. {{DOC}}
{{HOSP}}`
  },
  {
    id: 'hosp-10', class: 'hospital', register: 'emergency record',
    text: `{{HOSP}}
EMERGENCY DEPARTMENT
{{CITY}}

EMERGENCY CASE RECORD

Patient: {{NAME}}                        Age / Sex: {{AGE}} / Male
Arrival date and time: {{DATE}}, 02:40 am
Mode of arrival: Ambulance
Brought by: {{NAME2}}, neighbour
Provisional diagnosis: Acute gastroenteritis with dehydration

History: Loose stools and vomiting since the previous evening, around ten episodes. No blood in stools. No travel outside the city. No known comorbidities.

On examination: Pulse 112 per minute, blood pressure 96/60 mmHg, temperature 99.4 F, respiratory rate 22 per minute. Sunken eyes, dry mucosa, skin turgor reduced.

Treatment given in emergency:
  Intravenous normal saline 500 mL bolus, then 100 mL per hour
  Injection ondansetron 4 mg intravenous
  Injection pantoprazole 40 mg intravenous
  Stool routine examination sample sent

Response: Pulse settled to 88 per minute and blood pressure to 108/70 mmHg after two hours. Patient admitted to {{WARD}} ward for observation for 24 hours.

Advice to attendants: Do not give anything by mouth until reviewed. Inform the nursing station immediately if urine output decreases or if the patient becomes drowsy.

Dr. {{DOC}}
Junior Resident, Emergency Medicine`
  },

  /* --------------------------------------------------------------- other */
  {
    id: 'other-01', class: 'other', register: 'invitation',
    text: `Wedding Invitation

With the blessings of Lord Ganesha and our elders, we invite you to the wedding of

Riya and Karan

on Saturday, {{DATE}}
at {{TIME}}, followed by dinner

Venue: {{VENUE}}, {{ADDR}}, {{CITY}}

Baraat leaves the groom's residence at {{TIME2}}.
Please join us with your family to bless the couple.

RSVP: {{NAME}} {{PHONE}}

The couple requests your presence and blessings. No gifts please; your presence is enough.`
  },
  {
    id: 'other-02', class: 'other', register: 'timetable',
    text: `{{UNIV}}
Department of Computer Science
Class Timetable, Semester 5

Room: {{FLAT}}, {{BLOCK}} Block

Monday     Data Structures           09:00 - 10:00
Tuesday    Operating Systems         10:00 - 11:00
Wednesday  Database Systems          11:00 - 12:00
Thursday   Computer Networks         09:00 - 10:00
Friday     Machine Learning Lab      14:00 - 16:00

Mid semester examination: {{DATE}}
Practical examination: {{DATE2}}
Last date for submission of assignment 3: {{DATE3}}

Attendance below 75 per cent will attract a detention notice. Students are advised to check the notice board weekly for changes.

Class Coordinator
Department of Computer Science`
  },
  {
    id: 'other-03', class: 'other', register: 'menu',
    text: `{{VENUE}}
{{ADDR}}, {{CITY}}

MENU

Starters
  Paneer tikka             Rs. {{AMT}}
  Chicken seekh kebab      Rs. {{AMT2}}
  Veg spring rolls         Rs. {{AMT3}}

Main course
  Dal makhani              Rs. {{AMT4}}
  Paneer butter masala     Rs. {{AMT5}}
  Butter chicken           Rs. {{AMT6}}
  Veg biryani              Rs. {{AMT7}}

Breads
  Tandoori roti            Rs. {{AMT8}}
  Butter naan              Rs. {{AMT9}}

Desserts
  Gulab jamun (2 pieces)   Rs. {{AMT10}}
  Rasmalai                 Rs. {{AMT11}}

Beverages
  Masala chai              Rs. {{AMT12}}
  Fresh lime soda          Rs. {{AMT13}}

All prices are in rupees and exclusive of applicable taxes. Service charge of 5 per cent applies to dine in. We do not accept outside food or beverages. Jain options available on request.

Open daily 11:00 am to 11:00 pm.`
  },
  {
    id: 'other-04', class: 'other', register: 'membership form',
    text: `{{VENUE}} FITNESS STUDIO
MEMBERSHIP APPLICATION FORM

Full name: {{NAME}}
Date of birth: {{DATE}}
Mobile: {{PHONE}}
Address: {{ADDR}}, {{CITY}}
Emergency contact: {{NAME2}}, {{PHONE2}}

Plan selected: Quarterly (3 months)
Membership start date: {{DATE2}}
Membership end date: {{DATE3}}
Fee: Rs. {{AMT}}, payable in advance
Registration fee: Rs. {{AMT2}}

Declaration: I confirm that I am medically fit to undertake physical exercise and that I have not been advised otherwise by a doctor. I understand that the studio is not liable for any injury sustained during training. I agree to follow the rules of the studio, including carrying a towel and re-racking weights.

Cancellation: Membership fees are non refundable. A membership may be frozen for a maximum of 15 days on medical grounds, on production of a doctor's certificate.

Signature: ____________________     Date: {{DATE}}

For office use: Receipt No. {{REF}}, collected by {{NAME3}}`
  },
  {
    id: 'other-05', class: 'other', register: 'courier slip',
    text: `{{VENUE}} COURIER
TRACKING SLIP

AWB No.: {{REF}}
Booking date: {{DATE}}
From: {{NAME}}, {{ADDR}}, {{CITY}}
To: {{NAME2}}, {{ADDR}}, {{CITY}}
Weight: {{GRAMS}} g
Service: Surface
Contents declared: Documents
Charges: Rs. {{AMT}}
Expected delivery: {{DATE2}}

This consignment is not insured. Liability of the company is limited to Rs. {{AMT2}} or the value of the contents, whichever is lower, unless insurance is purchased at the time of booking.

Delivery attempts will be made twice. If the consignment is returned undelivered, return charges of Rs. {{AMT3}} shall be payable by the consignor.

Track your consignment at our website using the AWB number above.

Customer care: {{PHONE}}`
  },
  {
    id: 'other-06', class: 'other', register: 'warranty card',
    text: `PRODUCT WARRANTY CARD

Product: {{PRODUCT}}
Model: {{MODEL}}
Serial No.: {{REF}}
Date of purchase: {{DATE}}
Dealer: {{VENUE}}, {{CITY}}
Invoice No.: {{ACCT}}
Price paid: Rs. {{AMT}}

Warranty period: 12 months from the date of purchase, covering manufacturing defects only.

This warranty does not cover: damage caused by water, voltage fluctuation, physical impact, unauthorised repair, or normal wear of consumable parts. The warranty is void if the serial number is removed or altered.

To claim service, call {{PHONE}} or write to {{EMAIL}} with the serial number and a copy of the invoice. Service will be provided at the nearest authorised service centre. The customer is responsible for transporting the product to the service centre.

Please retain this card and the original invoice. Keep the carton and packing material for the first 30 days in case of a return.

Customer signature: ____________________`
  }
];
