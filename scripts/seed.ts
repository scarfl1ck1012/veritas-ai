// ============================================================
// Seed Script — Sample Insurance Policy Documents
// ============================================================
// Run: npx tsx scripts/seed.ts
// ============================================================

const SAMPLE_DOCUMENTS = [
  {
    title: "Standard Auto Insurance Policy",
    source: "Veritas Insurance Co. — Auto Policy Template",
    documentType: "policy",
    content: `
# STANDARD AUTOMOBILE INSURANCE POLICY

## SECTION 1: DEFINITIONS

"Covered Vehicle" means the vehicle described in the Declarations Page, including any replacement vehicle.

"Insured" means the named insured shown in the Declarations and the spouse if a resident of the same household.

"Collision" means the upset of your covered vehicle or its impact with another vehicle or object.

"Comprehensive Coverage" means coverage for loss caused other than by collision. This includes but is not limited to: fire, theft, vandalism, flood, hail, wind, earthquake, explosion, falling objects, missile damage, riot, and contact with animals.

"Actual Cash Value" means the replacement cost of the vehicle minus depreciation. The depreciation is determined by the condition, mileage, and market value of the vehicle at the time of loss.

## SECTION 2: COLLISION COVERAGE

We will pay for direct and accidental loss to your covered vehicle caused by collision, minus the applicable deductible shown in the Declarations.

### Deductibles
- Standard deductible: $500
- Reduced deductible for vehicles less than 3 years old: $250
- Zero deductible for windshield-only claims in applicable states

### Exclusions
We will NOT pay for loss:
1. To your covered vehicle while it is being used as a public or livery conveyance (e.g., rideshare services, unless additional rideshare coverage is purchased)
2. Caused by wear and tear, mechanical failure, or gradual deterioration
3. To equipment or accessories not factory-installed, unless scheduled on the policy
4. Resulting from racing, stunts, or organized competitions
5. To a vehicle owned by you but not listed on the policy

### Repair Process
1. You may choose any repair facility. We may inspect the vehicle before or after repairs.
2. We will pay the prevailing competitive labor rate in the area where the vehicle is repaired.
3. We may use aftermarket parts of like kind and quality if the vehicle is more than 2 model years old, unless prohibited by state law.
4. If the cost of repair exceeds the Actual Cash Value, the vehicle will be declared a total loss.

## SECTION 3: COMPREHENSIVE COVERAGE

We will pay for direct and accidental loss to your covered vehicle caused by events other than collision, minus the applicable deductible.

### Covered Perils
- Fire and lightning
- Theft or larceny
- Vandalism or malicious mischief
- Glass breakage
- Windstorm, hail, or flood
- Earthquake
- Explosion or volcanic eruption
- Falling objects
- Contact with a bird or animal
- Riot or civil commotion

### Hail Damage Claims
1. Hail damage claims must be filed within 30 days of the weather event.
2. The insured must provide photographic evidence of the damage.
3. We may require an independent inspection before authorizing repairs.
4. Paintless Dent Repair (PDR) is the preferred repair method for hail damage when applicable.
5. If conventional repair is necessary, we will pay for repainting affected panels.
6. The hail event must be verified through National Weather Service records for the reported date and location.

### Total Loss Provisions
When the cost of repair exceeds the Actual Cash Value:
1. We will pay the Actual Cash Value minus the deductible.
2. Actual Cash Value is determined using comparable vehicle listings, NADA guides, and local market conditions.
3. A typical total loss threshold is 70-80% of the vehicle's Actual Cash Value.

## SECTION 4: LIABILITY COVERAGE

We will pay damages for bodily injury or property damage for which any insured becomes legally responsible because of an auto accident.

### Coverage Limits
Coverage limits are shown as split limits (e.g., 100/300/100):
- First number: Maximum per person for bodily injury ($100,000)
- Second number: Maximum per accident for bodily injury ($300,000)
- Third number: Maximum per accident for property damage ($100,000)

## SECTION 5: CLAIM FILING PROCEDURES

### How to File a Claim
1. Report the incident to us within 48 hours of occurrence.
2. File a police report if required by law or if theft/vandalism is involved.
3. Provide photographs of the damage from multiple angles.
4. Obtain a repair estimate from a qualified repair facility.
5. Cooperate with our investigation and inspection process.

### Required Documentation
- Completed claim form
- Police report (if applicable)
- Photographs of damage (minimum 4: front, rear, both sides, plus close-ups of damage)
- Repair estimate from licensed repair facility
- Proof of ownership (title or registration)
- Valid driver's license of the operator at the time of loss

### Fraud Warning
Any person who knowingly presents a false or fraudulent claim for payment of a loss is guilty of a crime and may be subject to fines and confinement in state prison.

## SECTION 6: RENTAL REIMBURSEMENT

If rental reimbursement coverage is shown on your Declarations Page:
1. We will reimburse rental car expenses up to the daily limit shown while your covered vehicle is being repaired.
2. Maximum rental period: 30 days per claim.
3. Rental reimbursement begins on the date of loss or the date repairs begin, whichever is later.
4. Rental reimbursement ends on the date repairs are completed or the date we make a total loss payment, whichever occurs first.

## SECTION 7: GEOGRAPHIC COVERAGE

This policy applies to losses occurring within:
1. The United States of America
2. Its territories and possessions
3. Canada
4. While the vehicle is being transported between ports of the above regions

Coverage does NOT apply to losses occurring in Mexico unless Mexican coverage is specifically endorsed on this policy.
`,
  },
  {
    title: "Home Insurance Policy — Standard Coverage",
    source: "Veritas Insurance Co. — Homeowners Policy Template",
    documentType: "policy",
    content: `
# STANDARD HOMEOWNERS INSURANCE POLICY (HO-3)

## SECTION A: DWELLING COVERAGE

Coverage A insures the dwelling on the residence premises shown in the Declarations, including structures attached to the dwelling.

### Covered Perils (Open Perils)
Your dwelling is covered against risk of direct physical loss unless the loss is specifically excluded. This is known as "open perils" or "all risk" coverage.

### Common Exclusions
1. Flood (requires separate flood insurance policy through NFIP or private insurer)
2. Earthquake (available as separate endorsement)
3. Normal wear and tear, maintenance failures
4. Intentional damage by the insured
5. Government action or nuclear hazard
6. Mold (limited coverage, may require endorsement)

### Replacement Cost vs. Actual Cash Value
- Dwelling: Covered at Replacement Cost (no depreciation deducted)
- Contents: Covered at Actual Cash Value unless Replacement Cost endorsement is added
- The dwelling must be insured to at least 80% of its replacement cost for full Replacement Cost coverage to apply

## SECTION B: OTHER STRUCTURES

Coverage for structures on the premises that are separated from the dwelling by clear space, including:
- Detached garages
- Fences
- Storage sheds
- Swimming pools

Coverage limit: 10% of Coverage A amount.

## SECTION C: PERSONAL PROPERTY

### Coverage Limits for Specific Items
Certain categories have sub-limits:
- Cash and securities: $200
- Watercraft and trailers: $1,500
- Jewelry, watches, furs: $1,500 total (schedule for higher limits)
- Firearms: $2,500
- Silverware and goldware: $2,500
- Business property on premises: $2,500
- Business property off premises: $500
- Electronics: $5,000

### Water Damage Claims
1. Sudden and accidental discharge from plumbing is covered.
2. Gradual water damage (slow leaks) is NOT covered.
3. The insured must take reasonable steps to mitigate further damage.
4. Water damage from external flooding is NOT covered under standard homeowner's policy.

### Fire Damage Claims
1. Fire damage from any cause is covered, including electrical fires.
2. Smoke damage is covered even if no fire occurred on the insured premises.
3. Arson by the insured voids all coverage.
4. Fire department service charges are covered up to $500.

## SECTION D: LOSS OF USE

If a covered peril makes your home uninhabitable:
1. We pay Additional Living Expenses (ALE) — the increase in living expenses to maintain your normal standard of living
2. Fair Rental Value if part of the dwelling is rented
3. Coverage limit: 20% of Coverage A amount
4. Maximum period: up to 24 months

## CLAIM PROCEDURES

### Filing a Claim
1. Report damage to your insurer immediately, no later than 60 days from date of loss
2. Protect the property from further damage (mitigation duty)
3. Document all damage with photographs and video before cleanup
4. Keep receipts for any emergency repairs or temporary living expenses
5. Do not dispose of damaged items until the adjuster has inspected them
6. Cooperate fully with the claims investigation

### Proof of Loss
A sworn proof of loss statement must be filed within 60 days after the insurer's request. It must include:
- Date and cause of loss
- Interest of the insured and all others in the property
- Other insurance covering the loss
- Detailed inventory of damaged property with values
- Receipts, cancelled checks, and related documents
`,
  },
  {
    title: "Claims Investigation Guidelines",
    source: "Veritas Insurance Co. — Internal Claims Manual",
    documentType: "guidelines",
    content: `
# CLAIMS INVESTIGATION GUIDELINES

## FRAUD INDICATORS — RED FLAGS

### Documentation Red Flags
1. Claim filed shortly after policy inception or coverage increase
2. Insured is overly familiar with claims process and terminology
3. Insured is unusually cooperative or pushes for quick settlement
4. Receipts or estimates appear altered or fabricated
5. Multiple claims within a short period (claims frequency)
6. Prior similar claims with other insurers

### Vehicle Damage Red Flags
1. Damage inconsistent with reported cause of loss
2. Pre-existing damage mixed with new damage
3. Damage patterns inconsistent with the reported accident type
4. Inflated repair estimates (significantly above market rate)
5. Use of non-standard or out-of-area repair facilities
6. Vehicle identification number (VIN) discrepancies

### Property Damage Red Flags
1. Financial stress of the insured (mortgage default, bankruptcy)
2. Recent increase in coverage amounts
3. Excessive claim amounts relative to the property value
4. Delay in reporting the loss
5. Fire origin in multiple locations (arson indicator)
6. Valuable items recently added to inventory without proof of purchase

## VERIFICATION PROCEDURES

### Weather Event Verification
To verify weather-related claims:
1. Check National Weather Service records for the reported date and location
2. Cross-reference with local news reports of weather events
3. Verify the severity matches the type and extent of damage claimed
4. Confirm the insured property was within the affected geographic area
5. Use radar data if available to verify storm path and intensity

### Repair Estimate Verification
1. Compare the estimate against prevailing local labor rates
2. Verify parts pricing against OEM and aftermarket catalogs
3. Ensure repair scope matches documented damage
4. Check for duplicate line items or inflated quantities
5. Obtain an independent estimate if the submitted estimate exceeds market norms by more than 15%

### Photo Evidence Assessment
1. Check EXIF data for date, time, and location of photos
2. Verify photos are consistent with the reported damage
3. Look for signs of photo manipulation or staging
4. Ensure damage shown matches the type of peril claimed
5. Cross-reference multiple photos for consistency
6. AI-generated image detection: Run through image authenticity verification tools

## STANDARD REPAIR COST BENCHMARKS

### Auto Hail Damage
- Minor hail (dime-sized dents, <25 dents): $1,000 - $3,000 PDR
- Moderate hail (quarter-sized dents, 25-75 dents): $3,000 - $6,000 PDR
- Severe hail (golf ball+, >75 dents, cracked paint): $5,000 - $15,000 conventional
- Average PDR cost per dent: $50 - $120
- Replacement panels with paint: $500 - $1,500 per panel

### Auto Collision Repair
- Minor fender bender (bumper only): $800 - $2,500
- Moderate collision (1-2 panels): $3,000 - $8,000
- Major collision (structural damage): $8,000 - $20,000+
- Frame straightening: $600 - $2,000
- Paint booth and refinish per panel: $300 - $800

### Home Water Damage
- Minor (single room, surface damage): $1,000 - $4,000
- Moderate (multiple rooms, drywall replacement): $5,000 - $15,000
- Severe (structural damage, mold remediation): $15,000 - $50,000+
- Water extraction per square foot: $3 - $7
- Mold remediation per square foot: $10 - $25
`,
  },
];

async function seed() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  console.log("🔧 Initializing database...");
  const initRes = await fetch(`${baseUrl}/api/init-db`, { method: "POST" });
  if (!initRes.ok) {
    const err = await initRes.json();
    throw new Error(`DB init failed: ${err.error}`);
  }
  console.log("✅ Database initialized\n");

  for (const doc of SAMPLE_DOCUMENTS) {
    console.log(`📄 Ingesting: ${doc.title}`);
    const res = await fetch(`${baseUrl}/api/ingest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doc),
    });

    if (!res.ok) {
      const err = await res.json();
      console.error(`  ❌ Failed: ${err.error}`);
    } else {
      const data = await res.json();
      console.log(`  ✅ ${data.message}`);
    }
  }

  console.log("\n🎉 Seeding complete!");
}

seed().catch(console.error);
