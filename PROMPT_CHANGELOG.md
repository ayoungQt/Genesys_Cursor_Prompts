# Prompt Improvement Changelog

*All entries added to the top of this file in reverse chronological order.*

---

## 2025-12-03 - GC_V2.1 Improvements

### Summary
Major improvements to GC_V2.0 prompt based on audit analysis of 6 test cases. Focus on eliminating unnecessary sections, improving glossary enforcement, and making outputs more concise and actionable.

### Key Changes

#### 1. Removed INVENTORY Section Entirely
- **Issue**: Audit feedback showed all 6 cases had INVENTORY sections removed by human reviewers
- **Change**: Completely removed INVENTORY as a separate section
- **Impact**: Relevant asset/amount details now integrated into ACTIONS or OUTCOME when applicable
- **Example**: Instead of separate INVENTORY bullet, include asset details in ACTIONS (e.g., "Processed withdrawal of $5,234.56")

#### 2. Strengthened Glossary Enforcement
- **Issue**: Case 1 failed due to incorrect terms: "tax receiving" instead of "TFSA", "Eagle Mobile" instead of "Edge Mobile", "'H' series" instead of "Edge Margin Account"
- **Change**: 
  - Added "MANDATORY ENFORCEMENT" header to glossary section
  - Added explicit "NEVER use" examples for each term
  - Emphasized replacing slang with official terms
- **Impact**: More explicit instructions to prevent glossary term violations

#### 3. Made ACTIONS Section Conditional
- **Issue**: ACTIONS sections were included even when no transactions were processed
- **Change**: 
  - ACTIONS only included if specific transactions were processed
  - Moved ACTIONS before OUTCOME (chronological order)
  - Clarified: "Omit routine verifications"
- **Impact**: Cleaner outputs, only showing actions when they actually occurred

#### 4. Improved OUTCOME Section Guidance
- **Issue**: OUTCOME sections were too verbose and included step-by-step process instructions
- **Changes**:
  - Added explicit brevity requirement: "Maximum 2-3 short sentences or bullet points"
  - Clarified: "DO NOT include step-by-step process instructions (those belong in Activities)"
  - Focus on: resolution status, next steps, timelines only
- **Impact**: More concise, focused outcomes that don't duplicate Activities content

#### 5. Added Placeholder Prevention
- **Issue**: Risk of including "N/A", "None", "No actions taken" placeholders
- **Change**: 
  - Added explicit rule: "Never include 'N/A', 'None', 'No actions taken', or placeholders"
  - Instruction: "Omit sections with no content entirely"
  - Added to both RESOLUTION GUIDANCE and FORMATTING sections
- **Impact**: Cleaner outputs without placeholder text

#### 6. Enhanced Resolution Status Capture
- **Issue**: Case 6 showed missing resolution status ("issue was resolved")
- **Change**: 
  - Explicitly require capturing "whether the issue was resolved or requires follow-up"
  - Made OUTCOME the "most critical part" of Resolution section
- **Impact**: Better clarity on resolution status for next agent

### Character Count
- **GC_V2.0**: ~1,200 characters
- **GC_V2.1**: 2,877 characters (under 3,000 limit)
- **Increase**: Added detailed guidance while staying within application limits

### Testing Results
- Tested against 6 audit cases from CSV
- All outputs follow new structure
- No INVENTORY sections included
- ACTIONS only when transactions processed
- OUTCOME sections concise and focused

### Files Modified
- `prompts/GC_V2.0.txt` (original)
- `prompts/GC_V2.1.txt` (improved version)
- `outputs/prompt-test-outputs.md` (test outputs)

---

## Original Prompt: GC_V2.0

### Structure
- Role and Objective
- Glossary (basic mapping)
- Strict Rules (5 sections)
- Mandatory Output Template

### Known Issues (from audit)
1. Glossary terms not enforced strongly enough
2. INVENTORY section always included (unnecessary)
3. ACTIONS included even when no transactions
4. OUTCOME too verbose
5. Missing resolution status clarity

