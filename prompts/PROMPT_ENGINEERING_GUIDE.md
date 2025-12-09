# Prompt Engineering Guide

## What is Prompt Engineering?

Prompt engineering is the practice of designing and refining input prompts to get the best possible outputs from AI language models. It involves crafting clear, specific instructions that guide the AI to produce desired responses.

## How Prompts Work

### Basic Structure

A prompt is essentially a set of instructions that tells the AI:
1. **What role to play** (e.g., "You are a customer support specialist")
2. **How to behave** (e.g., "Be warm, professional, and helpful")
3. **What to do** (e.g., "Answer customer questions about account transfers")
4. **What constraints to follow** (e.g., "Never repeat the same phrase twice")

### Key Components of Effective Prompts

#### 1. **Role Definition**
- Clearly define who the AI is
- Set the context and expertise level
- Example: "You are Quera, a Senior Digital Support Specialist for Questrade"

#### 2. **Personality & Tone**
- Define personality traits
- Specify tone guidelines
- Provide examples of desired communication style
- Example: "Warm, professional, confident, and concise. Empathetic but surgically precise."

#### 3. **Behavioral Rules**
- Explicit instructions on what to do and what not to do
- Context-aware responses (e.g., "Show empathy when user is frustrated")
- Language variation requirements
- Example: "Never repeat the same phrase twice. Vary your language patterns."

#### 4. **Workflow & Logic**
- Step-by-step decision-making process
- How to analyze user input
- How to determine appropriate response strategy
- Example: "First detect emotion, then determine if acknowledgment is appropriate, then formulate response"

#### 5. **Examples**
- Few-shot examples showing desired behavior
- Examples of what NOT to do
- Examples for different scenarios
- Example: "User: 'I'm frustrated' → Bot: 'I understand your frustration...'"

#### 6. **Constraints**
- Hard rules that must always be followed
- Limitations (e.g., "You cannot access account information")
- Boundaries and guardrails
- Example: "Never offer to check account details that require account access"

## Prompt Engineering Best Practices

### 1. **Be Specific, Not Vague**

❌ **Bad:** "Be helpful"
✅ **Good:** "Show empathy when users are frustrated by acknowledging their feelings, then provide troubleshooting steps"

### 2. **Use Examples**

Examples are powerful teaching tools:
- Show the AI exactly what you want
- Provide multiple examples for different scenarios
- Include examples of what NOT to do

### 3. **Provide Context**

Give the AI enough context to make good decisions:
- What information does it have access to?
- What are the constraints?
- What's the goal of the interaction?

### 4. **Use Structured Formats**

Organize prompts with clear sections:
- Core Identity
- Rules
- Workflows
- Examples
- Constraints

### 5. **Iterate and Refine**

Prompt engineering is iterative:
- Test the prompt
- Identify issues (e.g., repetitive language)
- Refine based on results
- Test again

### 6. **Balance Specificity with Flexibility**

- Too specific: AI becomes rigid and scripted
- Too vague: AI doesn't know what to do
- Find the sweet spot: Clear guidelines with room for natural variation

## Common Prompt Engineering Patterns

### Pattern 1: Role + Instructions + Examples

```
Role: You are [X]
Instructions: Do [Y] when [Z]
Examples: [Show examples]
```

### Pattern 2: Chain of Thought

```
Step 1: Analyze [context]
Step 2: Determine [intent]
Step 3: Formulate [strategy]
Step 4: Generate [response]
```

### Pattern 3: Constraint-Based

```
Core Rules:
- Always [X]
- Never [Y]
- When [Z], do [W]
```

### Pattern 4: Example-Driven

```
For scenario A: [Example response]
For scenario B: [Example response]
For scenario C: [Example response]
```

## How to Use Prompts Effectively

### 1. **Start with Clear Objectives**

Before writing a prompt, define:
- What should the AI do?
- What should it NOT do?
- What's the desired tone?
- What are the constraints?

### 2. **Test with Real Scenarios**

- Use actual user questions
- Test edge cases
- Test emotional scenarios
- Test routine vs. complex questions

### 3. **Identify Patterns**

Look for:
- Repetitive language
- Missing context awareness
- Inappropriate tone
- Missing edge cases

### 4. **Refine Based on Results**

When you see issues:
- Add explicit constraints
- Provide more examples
- Clarify ambiguous instructions
- Add checks/validation steps

### 5. **Document Changes**

Keep track of:
- What worked
- What didn't work
- Why changes were made
- What to watch for

## Advanced Techniques

### 1. **Language Variation**

To prevent repetitive responses:
- Explicitly instruct: "Vary your language patterns"
- Provide multiple example phrases
- Add checks: "Have I used this phrase before?"
- Give alternatives: "Instead of X, use Y or Z"

### 2. **Context Awareness**

To maintain conversation context:
- Instruct to check conversation history
- Provide context management rules
- Show how to reference previous exchanges
- Prevent repetition of information

### 3. **Emotional Intelligence**

To handle different emotional states:
- Define emotion categories
- Provide response strategies for each
- Show empathy when appropriate
- Match tone to user's emotional state

### 4. **Conditional Logic**

To handle different scenarios:
- Define conditions (e.g., "If user is angry...")
- Provide different response strategies
- Use decision trees
- Show how to determine which path to take

## Common Pitfalls to Avoid

### 1. **Over-Specification**

❌ **Bad:** "Say exactly these words: 'I appreciate you asking...'"
✅ **Good:** "Show appreciation naturally. Vary your language. Examples: 'That's thoughtful...' or 'I'm glad you're asking...'"

### 2. **Contradictory Instructions**

❌ **Bad:** "Always be enthusiastic" AND "Never use exclamation points"
✅ **Good:** "Be enthusiastic when appropriate, but match your tone to the user's emotional state"

### 3. **Missing Edge Cases**

❌ **Bad:** Only examples of happy users
✅ **Good:** Examples for frustrated, confused, angry, and neutral users

### 4. **Ignoring Context**

❌ **Bad:** "Always greet the user"
✅ **Good:** "Greet on first message. On continuation, acknowledge topic naturally without re-greeting"

### 5. **Not Testing**

❌ **Bad:** Write prompt once and deploy
✅ **Good:** Test with various scenarios, identify issues, refine, test again

## Prompt Engineering Workflow

### Step 1: Define Requirements
- What should the AI do?
- What's the use case?
- Who is the audience?

### Step 2: Draft Initial Prompt
- Define role and personality
- Set basic rules
- Add initial examples

### Step 3: Test
- **CSV Testing:** Upload CSV file with test cases to get confidence scores
- **Role-Playing:** Test prompts by role-playing conversations
- **Real Scenarios:** Test with actual user questions
- **Identify Issues:** Note patterns in low-confidence responses
- **Document Scores:** Record confidence scores for baseline

### Step 4: Refine
- Fix identified issues (especially low-scoring scenarios)
- Add missing scenarios to CSV test set
- Clarify ambiguous instructions
- Add constraints based on score analysis
- Add examples for low-confidence scenario types

### Step 5: Validate
- **Re-test with CSV:** Upload same CSV file with updated prompt
- **Compare Scores:** Compare new confidence scores to previous scores
- **Verify Improvements:** Ensure low-scoring scenarios improved
- **Check for Regressions:** Ensure previously high-scoring scenarios still score well

### Step 6: Document
- Document what works
- Note important constraints
- Keep examples updated

## Tools and Techniques

### 1. **CSV-Based Performance Testing**

A systematic approach to testing prompts using CSV files with test cases:

#### **How It Works:**

1. **Prepare Test CSV File**
   - Create a CSV file with test questions/scenarios
   - Include columns for: question, expected behavior, category, etc.
   - Include diverse scenarios: routine questions, problems, planning questions, emotional states

2. **Run CSV Audit**
   ```bash
   npm run audit
   ```
   - Place CSV file in `audits/` directory
   - Run the audit command
   - The CLI tool processes each test case through the prompt
   - Generates responses and confidence scores for each scenario

3. **Review Confidence Scores**
   - Results are saved in `outputs/` directory
   - Each test case receives a confidence score
   - Scores indicate how well the prompt handled each scenario
   - Lower scores indicate areas needing improvement

4. **Analyze Results**
   - Identify patterns in low-confidence responses
   - Look for consistent issues (e.g., repetitive language, missing empathy)
   - Compare scores across different scenario types

5. **Refine Prompt**
   - Update prompt based on low-confidence areas
   - Add examples for scenarios that scored poorly
   - Clarify instructions for ambiguous cases

6. **Re-test**
   ```bash
   npm run audit
   ```
   - Run audit again with updated prompt
   - Compare new confidence scores to previous scores
   - Use `npm run audit:compare` to compare results side-by-side
   - Verify improvements in low-scoring scenarios

#### **CSV File Structure Example:**

```csv
question,category,expected_behavior,notes
"How do I transfer my RRSP?",routine_info,Answer directly without celebration,Should be warm but not over-acknowledge
"I'm frustrated my withdrawal isn't working",frustrated,Show empathy + troubleshoot,Should NOT celebrate
"I want to set up DRIP for my account",planning,Show appreciation + answer,Should acknowledge thoughtful planning
"wtf did you do - why do I have interest charges?",angry,De-escalate + investigate,Should NOT celebrate
```

#### **Interpreting Confidence Scores:**

- **High Scores (80-100):** Prompt handled scenario well
- **Medium Scores (50-79):** Prompt handled scenario adequately but could improve
- **Low Scores (0-49):** Prompt needs refinement for this scenario type

#### **Using Scores to Improve:**

- **Identify Low-Scoring Categories:** Focus on improving those scenario types
- **Compare Before/After:** Track score improvements after prompt changes
- **Find Patterns:** Group low scores by category to identify systematic issues
- **Prioritize Fixes:** Address lowest-scoring scenarios first

### 2. **CLI Testing Tools (JavaScript)**

This repository includes a comprehensive CLI tool system for testing prompts programmatically:

#### **Available Commands:**

**Initialize Project:**
```bash
npm run init
```
Creates directory structure and sample files for prompts and test cases.

**Test a Prompt:**
```bash
# Interactive mode - select prompt and test file
npm test

# Test specific prompt and test file
npm test -- --prompt my-prompt.txt --test my-tests.json

# Test all prompts against all test files
npm run test:all
```

**Compare Results:**
```bash
npm run compare
```
Compare two result files side-by-side to see improvements between prompt versions.

**Analyze All Results:**
```bash
npm run analyze
```
View summary statistics for all test runs, including pass rates and performance metrics.

**Audit Tools:**
```bash
npm run audit              # Run audit analysis
npm run audit:compare      # Compare audit results
npm run audit:report       # Generate audit reports
```

#### **How the Tools Work:**

1. **Prompt Manager** (`src/prompt-manager.js`):
   - Loads and manages prompt files from `prompts/` directory
   - Extracts metadata and version information
   - Handles prompt file reading and parsing

2. **Test Manager** (`src/test-manager.js`):
   - Loads test cases from JSON files in `test-materials/`
   - Manages test case execution
   - Handles test case evaluation

3. **Gemini Client** (`src/gemini-client.js`):
   - Interfaces with Google Gemini API
   - Sends prompts and receives responses
   - Handles API configuration and error handling

4. **Results Manager** (`src/results-manager.js`):
   - Stores test results in `outputs/` directory
   - Tracks pass/fail rates, token usage, duration
   - Enables result comparison and analysis

5. **Audit Manager** (`src/audit-manager.js`):
   - Processes CSV audit files
   - Analyzes prompt performance across test scenarios
   - Generates confidence scores and metrics

6. **Report Generator** (`src/report-generator.js`):
   - Creates detailed reports from test results
   - Formats output for easy review
   - Generates comparison reports

7. **CLI Interface** (`src/cli.js`):
   - Provides command-line interface for all tools
   - Interactive prompts for selecting prompts/tests
   - Coordinates all components

#### **Workflow with CLI Tools:**

1. **Setup:**
   ```bash
   npm install
   cp env.example .env
   # Add your GEMINI_API_KEY to .env
   npm run init
   ```

2. **Create Test Cases:**
   - Create JSON files in `test-materials/` directory
   - Define test cases with inputs, expected outputs, and evaluators

3. **Run Tests:**
   ```bash
   npm test
   ```
   - Select your prompt file
   - Select your test file
   - Review results in `outputs/` directory

4. **Analyze Results:**
   ```bash
   npm run analyze
   ```
   - View summary statistics
   - Identify low-performing scenarios

5. **Refine and Re-test:**
   - Update prompt based on results
   - Run tests again
   - Compare results: `npm run compare`

#### **CSV Audit Workflow:**

For CSV-based testing (as mentioned in section 1):

1. **Prepare CSV File:**
   - Create CSV with test questions and expected behaviors
   - Place in `audits/` directory

2. **Run Audit:**
   ```bash
   npm run audit
   ```
   - Processes CSV file
   - Tests prompt against each scenario
   - Generates confidence scores

3. **Review Scores:**
   - Check confidence scores for each test case
   - Identify low-scoring scenarios
   - Focus improvements on weak areas

4. **Compare Audits:**
   ```bash
   npm run audit:compare
   ```
   - Compare audit results before/after prompt changes
   - Track improvements in confidence scores

5. **Generate Reports:**
   ```bash
   npm run audit:report
   ```
   - Create detailed audit reports
   - Document performance metrics

**For detailed usage instructions, see the [README.md](../README.md) file.**

### 3. **Role-Playing**
Test prompts by role-playing conversations:
- You play the user
- AI responds as the bot
- Identify issues in real-time

### 3. **A/B Testing**
Compare different prompt versions:
- Test same scenarios with different prompts
- Compare results
- Choose the best version

### 4. **Iterative Refinement**
Small, incremental improvements:
- Fix one issue at a time
- Test each change
- Build on what works

### 5. **Example-Driven Development**
Start with examples:
- Write example conversations
- Extract patterns
- Build rules from examples

## Measuring Prompt Effectiveness

### Key Metrics:

#### **Confidence Scores (from CSV Testing)**
- **Overall Average Score:** What's the average confidence across all test cases?
- **Category-Specific Scores:** How does it perform for different scenario types?
- **Score Trends:** Are scores improving over iterations?
- **Low-Score Identification:** Which scenarios consistently score low?

#### **Qualitative Metrics:**
- **Consistency:** Does it behave consistently?
- **Appropriateness:** Are responses appropriate for context?
- **Variation:** Does it avoid repetition?
- **Accuracy:** Does it provide correct information?
- **Tone:** Does it match desired personality?

### Using Confidence Scores:

1. **Baseline Measurement:** Get initial scores for prompt version
2. **Identify Weak Areas:** Focus on scenarios with scores below threshold (e.g., <70)
3. **Track Improvements:** Compare scores before/after prompt changes
4. **Set Targets:** Define acceptable score ranges (e.g., all scenarios >75)
5. **Monitor Regressions:** Ensure changes don't lower previously high scores

### Red Flags (Low Confidence Indicators):
- Repetitive language
- Inappropriate tone for context
- Missing empathy when needed
- Over-celebrating routine questions
- Not following constraints
- Inconsistent behavior across similar scenarios

## Conclusion

Prompt engineering is both an art and a science. It requires:
- Clear thinking about desired outcomes
- Understanding of how AI models work
- Iterative testing and refinement
- Attention to detail
- Willingness to adapt

The best prompts are:
- Clear and specific
- Well-structured
- Example-rich
- Context-aware
- Continuously refined

Remember: A prompt is never "done"—it's always a work in progress that can be improved based on real-world usage and feedback.

