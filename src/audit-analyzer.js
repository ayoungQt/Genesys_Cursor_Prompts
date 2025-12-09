import { GeminiClient } from './gemini-client.js';

/**
 * Analyzes audit data using Gemini API - 100% LLM-powered analysis
 * No keyword mapping or pattern recognition algorithms
 */
export class AuditAnalyzer {
  constructor() {
    this.client = new GeminiClient();
  }

  /**
   * Analyze a single test case (CSV row) using Gemini
   * @param {Object} record - Single audit record
   * @returns {Promise<Object>} Analysis result with scores and critiques
   */
  async analyzeTestCase(record) {
    const analysisPrompt = this.buildTestCaseAnalysisPrompt(record);
    
    try {
      const response = await this.client.generate(analysisPrompt, {
        generationConfig: {
          temperature: 0.3, // Lower temperature for more consistent scoring
          maxOutputTokens: 2048,
        },
      });

      return this.parseTestCaseAnalysis(response.text, record);
    } catch (error) {
      throw new Error(`Failed to analyze test case: ${error.message}`);
    }
  }

  /**
   * Build prompt for analyzing a single test case
   * @param {Object} record - Audit record
   * @returns {string} Analysis prompt
   */
  buildTestCaseAnalysisPrompt(record) {
    const transcriptSection = record.transcript && record.transcript.trim() && record.transcript !== 'N/A'
      ? `**TRANSCRIPT:**
${record.transcript}`
      : `**TRANSCRIPT:** Not provided (analysis based on summaries only)`;

    return `You are an expert evaluator of customer service transcript summaries. Your task is to provide a holistic, contextual evaluation of two summaries for the same customer interaction.

${transcriptSection}

**INTERACTION TYPE:** ${record.callOrChat || 'Unknown'}

**BASELINE OUTPUT (Human-written Salesforce notes):**
${record.humanNotes || 'N/A'}

**CURRENT AI OUTPUT (GC Agent CoPilot Summary):**
${record.aiSummary || 'N/A'}

**QUALITY ASSESSMENT FROM AUDIT:** ${record.qualityAssessment || 'N/A'}
**FAILURE REASONS (if any):** ${record.failureReasons || 'None provided'}

---

Please provide a comprehensive analysis in the following structured format:

## 1. DESIRED OUTPUT (Baseline) Analysis

**Score:** [X/10]
Provide a score from 0-10 where:
- 10 = Perfect summary that would fully enable the next agent
- 7-9 = Good summary with minor gaps
- 4-6 = Functional but missing important context or clarity
- 0-3 = Poor summary that would confuse the next agent

**Critique:**
Provide a detailed holistic analysis of the baseline output. Evaluate:
- Does it identify the ULTIMATE GOAL (not just the opening question)?
- Does it provide sufficient context and "why" behind actions?
- Is there redundancy or repetition?
- Are grammar and flow clear?
- Does it capture strategic purpose vs just listing tasks?
- Does it explain cause-and-effect relationships?
- Are specifics (account numbers, amounts, tickers) properly included?
- Is the resolution clear and actionable?

Identify specific issues such as:
- Primacy Bias (focusing on opening question instead of ultimate goal)
- Missing Context (lack of "why" behind actions)
- Redundancy (repetitive information)
- Grammar/Flow issues
- Other issues you identify

## 2. OUTPUT (Current AI Version) Analysis

**Score:** [X/10]
Provide a score from 0-10 using the same scale as above.

**Critique:**
Provide a detailed holistic analysis comparing the AI output to the baseline. Evaluate:
- Strategic Purpose: Does it correctly identify the ultimate goal?
- Better Cause-and-Effect: Does it explain why things happened?
- Specifics & Privacy: Are account numbers, amounts, tickers properly included and redacted?
- Clearer Resolution: Is the next steps/outcome clearly stated?
- Comparison to Baseline: What does it do better? What does it miss?

Identify strengths such as:
- Strategic Purpose clarity
- Better Cause-and-Effect explanations
- Specifics & Privacy handling
- Clearer Resolution
- Other strengths you identify

Identify areas for improvement:
- What critical information is missing compared to baseline?
- What could be clearer or more actionable?
- What patterns or issues need addressing?

---

Provide your analysis now. Be thorough, contextual, and holistic - do not rely on keyword matching. Understand the full context and intent of each summary.`;
  }

  /**
   * Parse Gemini's analysis response into structured format
   * @param {string} responseText - Gemini's response
   * @param {Object} record - Original record for reference
   * @returns {Object} Parsed analysis result
   */
  parseTestCaseAnalysis(responseText, record) {
    // Extract scores using regex
    const baselineScoreMatch = responseText.match(/DESIRED OUTPUT.*?Score:\s*(\d+(?:\.\d+)?)\/10/si);
    const aiScoreMatch = responseText.match(/OUTPUT.*?Score:\s*(\d+(?:\.\d+)?)\/10/si);

    const baselineScore = baselineScoreMatch ? parseFloat(baselineScoreMatch[1]) : null;
    const aiScore = aiScoreMatch ? parseFloat(aiScoreMatch[1]) : null;

    // Extract critiques (everything between the headers)
    const baselineCritiqueMatch = responseText.match(/DESIRED OUTPUT.*?Critique:\s*(.*?)(?=##|OUTPUT|$)/si);
    const aiCritiqueMatch = responseText.match(/OUTPUT.*?Critique:\s*(.*?)(?=$)/si);

    return {
      accountNumber: record.accountNumber,
      baseline: {
        score: baselineScore,
        critique: baselineCritiqueMatch ? baselineCritiqueMatch[1].trim() : '',
        rawNotes: record.humanNotes,
      },
      aiOutput: {
        score: aiScore,
        critique: aiCritiqueMatch ? aiCritiqueMatch[1].trim() : '',
        rawSummary: record.aiSummary,
      },
      transcript: record.transcript,
      callOrChat: record.callOrChat,
      qualityAssessment: record.qualityAssessment,
      failureReasons: record.failureReasons,
      rawAnalysis: responseText, // Keep full response for reference
    };
  }

  /**
   * Analyze patterns across all test cases using Gemini
   * @param {Array} analyses - Array of individual test case analyses
   * @returns {Promise<Object>} Pattern analysis result
   */
  async analyzePatterns(analyses) {
    const patternPrompt = this.buildPatternAnalysisPrompt(analyses);
    
    try {
      const response = await this.client.generate(patternPrompt, {
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 2048,
        },
      });

      return {
        patterns: response.text,
        summary: this.extractPatternSummary(analyses),
      };
    } catch (error) {
      throw new Error(`Failed to analyze patterns: ${error.message}`);
    }
  }

  /**
   * Build prompt for pattern analysis across all cases
   * @param {Array} analyses - All test case analyses
   * @returns {string} Pattern analysis prompt
   */
  buildPatternAnalysisPrompt(analyses) {
    const summaryData = analyses.map((analysis, index) => {
      return `Case ${index + 1}:
- Baseline Score: ${analysis.baseline.score || 'N/A'}/10
- AI Score: ${analysis.aiOutput.score || 'N/A'}/10
- Quality Assessment: ${analysis.qualityAssessment || 'N/A'}
- Failure Reasons: ${analysis.failureReasons || 'None'}
- Baseline Critique Summary: ${analysis.baseline.critique.substring(0, 200)}...
- AI Critique Summary: ${analysis.aiOutput.critique.substring(0, 200)}...`;
    }).join('\n\n');

    return `You are analyzing patterns across ${analyses.length} customer service transcript summary evaluations. 

**ANALYSIS DATA:**
${summaryData}

Please provide a holistic analysis identifying:
1. **Common Failure Patterns**: What recurring issues appear in AI summaries?
2. **Gap Analysis**: What do human-written notes consistently include that AI summaries miss?
3. **Strengths**: What does the AI consistently do well?
4. **Category Classification**: Group failures by type (e.g., Missing Context, Primacy Bias, Redundancy, Grammar/Flow, Strategic Purpose, etc.)
5. **Trends**: Are there patterns in scores? Do certain types of interactions (Call vs Chat) perform differently?

Provide your analysis in a structured format. Be holistic and contextual - understand the full picture, not just keywords.`;
  }

  /**
   * Extract summary statistics from analyses
   * @param {Array} analyses - All test case analyses
   * @returns {Object} Summary statistics
   */
  extractPatternSummary(analyses) {
    const validBaselineScores = analyses.filter(a => a.baseline.score !== null).map(a => a.baseline.score);
    const validAIScores = analyses.filter(a => a.aiOutput.score !== null).map(a => a.aiOutput.score);
    
    const avgBaselineScore = validBaselineScores.length > 0
      ? validBaselineScores.reduce((a, b) => a + b, 0) / validBaselineScores.length
      : 0;
    
    const avgAIScore = validAIScores.length > 0
      ? validAIScores.reduce((a, b) => a + b, 0) / validAIScores.length
      : 0;

    const qualityAssessments = analyses.map(a => a.qualityAssessment?.toLowerCase() || '');
    const passed = qualityAssessments.filter(q => q.includes('yes') || q.includes('y')).length;
    const failed = qualityAssessments.filter(q => q.includes('no') || q.includes('n')).length;

    return {
      totalCases: analyses.length,
      avgBaselineScore: avgBaselineScore.toFixed(2),
      avgAIScore: avgAIScore.toFixed(2),
      scoreDifference: (avgAIScore - avgBaselineScore).toFixed(2),
      passed: passed,
      failed: failed,
      passRate: analyses.length > 0 ? ((passed / analyses.length) * 100).toFixed(2) + '%' : '0%',
    };
  }

  /**
   * Generate recommendations for prompt improvement using Gemini
   * @param {Array} analyses - All test case analyses
   * @param {Object} patterns - Pattern analysis result
   * @returns {Promise<Object>} Recommendations
   */
  async generateRecommendations(analyses, patterns) {
    const recommendationPrompt = this.buildRecommendationPrompt(analyses, patterns);
    
    try {
      const response = await this.client.generate(recommendationPrompt, {
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 2048,
        },
      });

      return {
        recommendations: response.text,
        examples: this.extractExampleCases(analyses),
      };
    } catch (error) {
      throw new Error(`Failed to generate recommendations: ${error.message}`);
    }
  }

  /**
   * Build prompt for generating recommendations
   * @param {Array} analyses - All test case analyses
   * @param {Object} patterns - Pattern analysis
   * @returns {string} Recommendation prompt
   */
  buildRecommendationPrompt(analyses, patterns) {
    const lowScoringCases = analyses
      .filter(a => a.aiOutput.score !== null && a.aiOutput.score < 7)
      .slice(0, 3)
      .map((a, i) => `Case ${i + 1}: Score ${a.aiOutput.score}/10\nAI Output: ${a.aiOutput.rawSummary.substring(0, 300)}...\nIssues: ${a.aiOutput.critique.substring(0, 200)}...`)
      .join('\n\n');

    return `You are a prompt engineering expert. Based on the following analysis of transcript summaries, provide specific, actionable recommendations for improving the prompt used to generate these summaries.

**PATTERN ANALYSIS:**
${patterns.patterns}

**LOW-SCORING CASES:**
${lowScoringCases || 'None identified'}

**SUMMARY STATISTICS:**
- Average AI Score: ${patterns.summary.avgAIScore}/10
- Average Baseline Score: ${patterns.summary.avgBaselineScore}/10
- Pass Rate: ${patterns.summary.passRate}

Please provide:
1. **Specific Prompt Improvements**: What should be added, removed, or modified in the prompt?
2. **Examples of Good vs Bad**: Show examples of what good summaries look like vs what needs improvement
3. **Suggested Prompt Modifications**: Provide concrete prompt text changes
4. **Priority**: Which improvements should be addressed first?

Be specific and actionable. Reference the actual issues identified in the pattern analysis.`;
  }

  /**
   * Extract example cases for recommendations
   * @param {Array} analyses - All test case analyses
   * @returns {Object} Example cases
   */
  extractExampleCases(analyses) {
    const bestCase = analyses
      .filter(a => a.aiOutput.score !== null)
      .sort((a, b) => b.aiOutput.score - a.aiOutput.score)[0];
    
    const worstCase = analyses
      .filter(a => a.aiOutput.score !== null)
      .sort((a, b) => a.aiOutput.score - b.aiOutput.score)[0];

    return {
      best: bestCase || null,
      worst: worstCase || null,
    };
  }

  /**
   * Generate an improved prompt based on audit analysis
   * @param {string} currentPromptText - Current prompt text
   * @param {Array} analyses - All test case analyses
   * @param {Object} patterns - Pattern analysis result
   * @param {Object} recommendations - Recommendations result
   * @returns {Promise<Object>} Improved prompt with rationale
   */
  async generateImprovedPrompt(currentPromptText, analyses, patterns, recommendations) {
    const promptGenerationPrompt = this.buildPromptGenerationPrompt(
      currentPromptText,
      analyses,
      patterns,
      recommendations
    );

    try {
      const response = await this.client.generate(promptGenerationPrompt, {
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 4096, // Longer for full prompt generation
        },
      });

      return this.parseImprovedPrompt(response.text, currentPromptText);
    } catch (error) {
      throw new Error(`Failed to generate improved prompt: ${error.message}`);
    }
  }

  /**
   * Build prompt for generating improved prompt
   * @param {string} currentPromptText - Current prompt
   * @param {Array} analyses - Test case analyses
   * @param {Object} patterns - Pattern analysis
   * @param {Object} recommendations - Recommendations
   * @returns {string} Prompt generation prompt
   */
  buildPromptGenerationPrompt(currentPromptText, analyses, patterns, recommendations) {
    const lowScoringCases = analyses
      .filter(a => a.aiOutput.score !== null && a.aiOutput.score < 7)
      .slice(0, 2)
      .map((a, i) => `Case ${i + 1}: Score ${a.aiOutput.score}/10\nIssues: ${a.aiOutput.critique.substring(0, 300)}...`)
      .join('\n\n');

    return `You are an expert prompt engineer. Your task is to create an IMPROVED VERSION of the current prompt based on comprehensive audit analysis.

**CURRENT PROMPT:**
\`\`\`
${currentPromptText}
\`\`\`

**AUDIT ANALYSIS SUMMARY:**
- Average AI Score: ${patterns.summary.avgAIScore}/10
- Average Baseline Score: ${patterns.summary.avgBaselineScore}/10
- Pass Rate: ${patterns.summary.passRate}

**PATTERN ANALYSIS:**
${patterns.patterns.substring(0, 1000)}...

**RECOMMENDATIONS:**
${recommendations.recommendations.substring(0, 1000)}...

**LOW-SCORING CASES:**
${lowScoringCases || 'None identified'}

---

**YOUR TASK:**
Generate an IMPROVED VERSION of the prompt that addresses the issues identified in the audit analysis. 

**REQUIREMENTS:**
1. Keep the core structure and format of the current prompt
2. Address specific issues identified (Primacy Bias, Missing Context, etc.)
3. Incorporate recommendations from the analysis
4. Maintain all existing functionality (glossary, rules, template)
5. Make improvements that will help the AI generate better summaries

**OUTPUT FORMAT:**
Provide your response in this exact format:

## IMPROVED PROMPT
[The complete improved prompt text here - include everything, maintain formatting]

## RATIONALE
[Explain what you changed and why, referencing specific issues from the analysis]

## KEY IMPROVEMENTS
[List the main improvements made]

Generate the improved prompt now.`;
  }

  /**
   * Parse Gemini's improved prompt response
   * @param {string} responseText - Gemini's response
   * @param {string} currentPromptText - Original prompt for comparison
   * @returns {Object} Parsed improved prompt
   */
  parseImprovedPrompt(responseText, currentPromptText) {
    // Extract improved prompt (between ## IMPROVED PROMPT and ## RATIONALE)
    const improvedPromptMatch = responseText.match(/## IMPROVED PROMPT\s*\n([\s\S]*?)(?=\n## RATIONALE|$)/i);
    const rationaleMatch = responseText.match(/## RATIONALE\s*\n([\s\S]*?)(?=\n## KEY IMPROVEMENTS|$)/i);
    const improvementsMatch = responseText.match(/## KEY IMPROVEMENTS\s*\n([\s\S]*?)$/i);

    let improvedPrompt = improvedPromptMatch ? improvedPromptMatch[1].trim() : '';
    
    // If parsing failed, try to extract the prompt differently
    if (!improvedPrompt || improvedPrompt.length < 50) {
      // Fallback: look for code blocks or the main content
      const codeBlockMatch = responseText.match(/```[\s\S]*?\n([\s\S]*?)```/);
      if (codeBlockMatch) {
        improvedPrompt = codeBlockMatch[1].trim();
      } else {
        // Last resort: use everything before RATIONALE section
        const beforeRationale = responseText.split(/## RATIONALE/i)[0];
        improvedPrompt = beforeRationale.replace(/## IMPROVED PROMPT/i, '').trim();
      }
    }

    // Clean up the prompt (remove markdown code fences if present)
    improvedPrompt = improvedPrompt.replace(/^```[\w]*\n?/gm, '').replace(/```$/gm, '').trim();

    return {
      improvedPrompt: improvedPrompt || currentPromptText, // Fallback to original if parsing fails
      rationale: rationaleMatch ? rationaleMatch[1].trim() : '',
      keyImprovements: improvementsMatch ? improvementsMatch[1].trim() : '',
      rawResponse: responseText,
    };
  }
}

