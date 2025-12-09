import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { Config } from './config.js';

/**
 * Generates markdown reports from Gemini analysis outputs
 */
export class ReportGenerator {
  constructor() {
    this.reportsDir = join(Config.rootDir, 'outputs', 'audit-reports');
    this.ensureReportsDir();
  }

  ensureReportsDir() {
    if (!existsSync(this.reportsDir)) {
      mkdirSync(this.reportsDir, { recursive: true });
    }
  }

  /**
   * Generate a comprehensive audit report
   * @param {string} auditFilename - Name of the audit CSV file
   * @param {Array} analyses - Array of test case analyses
   * @param {Object} patterns - Pattern analysis result
   * @param {Object} recommendations - Recommendations result
   * @returns {string} Path to saved report file
   */
  generateReport(auditFilename, analyses, patterns, recommendations) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportFilename = `audit-report-${auditFilename.replace('.csv', '')}-${timestamp}.md`;
    const filePath = join(this.reportsDir, reportFilename);

    const report = this.buildReport(auditFilename, analyses, patterns, recommendations);
    
    writeFileSync(filePath, report, 'utf-8');
    return filePath;
  }

  /**
   * Build the markdown report content
   * @param {string} auditFilename - Audit file name
   * @param {Array} analyses - Test case analyses
   * @param {Object} patterns - Pattern analysis
   * @param {Object} recommendations - Recommendations
   * @returns {string} Markdown report content
   */
  buildReport(auditFilename, analyses, patterns, recommendations) {
    const report = [];
    
    // Header
    report.push('# Audit Analysis Report');
    report.push('');
    report.push(`**Audit File:** ${auditFilename}`);
    report.push(`**Generated:** ${new Date().toISOString()}`);
    report.push(`**Total Cases Analyzed:** ${analyses.length}`);
    report.push('');

    // Executive Summary
    report.push('## Executive Summary');
    report.push('');
    report.push('### Key Metrics');
    report.push('');
    report.push(`- **Average Baseline Score:** ${patterns.summary.avgBaselineScore}/10`);
    report.push(`- **Average AI Score:** ${patterns.summary.avgAIScore}/10`);
    report.push(`- **Score Difference:** ${patterns.summary.scoreDifference > 0 ? '+' : ''}${patterns.summary.scoreDifference}`);
    report.push(`- **Pass Rate:** ${patterns.summary.passRate} (${patterns.summary.passed} passed, ${patterns.summary.failed} failed)`);
    report.push('');

    // Per-Test-Case Comparisons
    report.push('## Per-Test-Case Analysis');
    report.push('');
    report.push('*Each test case includes a comparison of the baseline (human-written) output vs the current AI output.*');
    report.push('');

    analyses.forEach((analysis, index) => {
      report.push(`### Test Case ${index + 1}${analysis.accountNumber ? ` - Account ${analysis.accountNumber}` : ''}`);
      report.push('');
      report.push(`**Interaction Type:** ${analysis.callOrChat || 'Unknown'}`);
      report.push(`**Quality Assessment:** ${analysis.qualityAssessment || 'N/A'}`);
      if (analysis.failureReasons) {
        report.push(`**Failure Reasons:** ${analysis.failureReasons}`);
      }
      report.push('');

      // Desired Output (Baseline)
      report.push('#### 1. "Desired Output" (Baseline)');
      report.push('');
      report.push(`**Score:** ${analysis.baseline.score !== null ? `${analysis.baseline.score}/10` : 'N/A'}`);
      report.push('');
      report.push('**Critique:**');
      report.push('');
      report.push(this.formatCritique(analysis.baseline.critique));
      report.push('');
      report.push('**Baseline Output:**');
      report.push('```');
      report.push(analysis.baseline.rawNotes || 'N/A');
      report.push('```');
      report.push('');

      // Current AI Output
      report.push('#### 2. "Output" (Current AI Version)');
      report.push('');
      report.push(`**Score:** ${analysis.aiOutput.score !== null ? `${analysis.aiOutput.score}/10` : 'N/A'}`);
      report.push('');
      report.push('**Critique:**');
      report.push('');
      report.push(this.formatCritique(analysis.aiOutput.critique));
      report.push('');
      report.push('**AI Output:**');
      report.push('```');
      report.push(analysis.aiOutput.rawSummary || 'N/A');
      report.push('```');
      report.push('');

      // Transcript (if available, truncated)
      if (analysis.transcript && analysis.transcript.length > 0 && 
          analysis.transcript.trim() !== '' && analysis.transcript !== 'N/A') {
        report.push('<details>');
        report.push('<summary>View Transcript</summary>');
        report.push('');
        report.push('```');
        const transcriptPreview = analysis.transcript.length > 1000 
          ? analysis.transcript.substring(0, 1000) + '...' 
          : analysis.transcript;
        report.push(transcriptPreview);
        report.push('```');
        report.push('</details>');
        report.push('');
      } else {
        report.push('*Note: Transcript not provided. Analysis based on summaries only.*');
        report.push('');
      }

      report.push('---');
      report.push('');
    });

    // Pattern Analysis
    report.push('## Pattern Analysis');
    report.push('');
    report.push('*Holistic analysis of patterns across all test cases.*');
    report.push('');
    report.push(this.formatLongText(patterns.patterns));
    report.push('');

    // Recommendations
    report.push('## Recommendations for Prompt Improvement');
    report.push('');
    report.push('*Actionable suggestions based on the analysis.*');
    report.push('');
    report.push(this.formatLongText(recommendations.recommendations));
    report.push('');

    // Improved Prompt (if generated)
    if (recommendations.improvedPrompt) {
      report.push('## Improved Prompt Generated');
      report.push('');
      report.push(`**New Version:** \`${recommendations.improvedPrompt.filename}\``);
      report.push('');
      
      if (recommendations.improvedPrompt.keyImprovements) {
        report.push('### Key Improvements');
        report.push('');
        report.push(this.formatLongText(recommendations.improvedPrompt.keyImprovements));
        report.push('');
      }

      if (recommendations.improvedPrompt.rationale) {
        report.push('### Rationale for Changes');
        report.push('');
        report.push(this.formatLongText(recommendations.improvedPrompt.rationale));
        report.push('');
      }

      report.push('### Improved Prompt Text');
      report.push('');
      report.push('```');
      report.push(recommendations.improvedPrompt.promptText);
      report.push('```');
      report.push('');
      report.push(`*This improved prompt has been saved to \`prompts/${recommendations.improvedPrompt.filename}\`*`);
      report.push('');
    }

    // Examples
    if (recommendations.examples.best || recommendations.examples.worst) {
      report.push('## Example Cases');
      report.push('');
      
      if (recommendations.examples.best) {
        report.push('### Best Performing Case');
        report.push('');
        report.push(`**Score:** ${recommendations.examples.best.aiOutput.score}/10`);
        report.push('');
        report.push('**AI Output:**');
        report.push('```');
        report.push(recommendations.examples.best.aiOutput.rawSummary || 'N/A');
        report.push('```');
        report.push('');
      }

      if (recommendations.examples.worst) {
        report.push('### Worst Performing Case');
        report.push('');
        report.push(`**Score:** ${recommendations.examples.worst.aiOutput.score}/10`);
        report.push('');
        report.push('**AI Output:**');
        report.push('```');
        report.push(recommendations.examples.worst.aiOutput.rawSummary || 'N/A');
        report.push('```');
        report.push('');
        report.push('**Issues Identified:**');
        report.push(this.formatCritique(recommendations.examples.worst.aiOutput.critique));
        report.push('');
      }
    }

    // Footer
    report.push('---');
    report.push('');
    report.push('*Report generated using Gemini AI for holistic, contextual analysis.*');
    report.push('');

    return report.join('\n');
  }

  /**
   * Format critique text for markdown
   * @param {string} critique - Critique text
   * @returns {string} Formatted critique
   */
  formatCritique(critique) {
    if (!critique) return '*No critique available*';
    
    // Split into paragraphs and format
    const paragraphs = critique.split(/\n\s*\n/).filter(p => p.trim());
    return paragraphs.map(p => p.trim()).join('\n\n');
  }

  /**
   * Format long text blocks for markdown
   * @param {string} text - Text to format
   * @returns {string} Formatted text
   */
  formatLongText(text) {
    if (!text) return '*No content available*';
    
    // Split into sections if numbered
    const lines = text.split('\n');
    const formatted = [];
    
    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) {
        formatted.push('');
      } else if (trimmed.match(/^\d+\./)) {
        // Numbered list item
        formatted.push(trimmed);
      } else if (trimmed.match(/^[A-Z][^:]+:$/)) {
        // Section header
        formatted.push(`**${trimmed}**`);
      } else {
        formatted.push(trimmed);
      }
    });
    
    return formatted.join('\n');
  }

  /**
   * Generate a summary report (shorter version)
   * @param {string} auditFilename - Audit file name
   * @param {Object} summary - Summary statistics
   * @returns {string} Path to saved summary file
   */
  generateSummaryReport(auditFilename, summary) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportFilename = `summary-${auditFilename.replace('.csv', '')}-${timestamp}.md`;
    const filePath = join(this.reportsDir, reportFilename);

    const report = [
      '# Audit Summary Report',
      '',
      `**Audit File:** ${auditFilename}`,
      `**Generated:** ${new Date().toISOString()}`,
      '',
      '## Summary Statistics',
      '',
      `- **Total Cases:** ${summary.totalCases}`,
      `- **Average Baseline Score:** ${summary.avgBaselineScore}/10`,
      `- **Average AI Score:** ${summary.avgAIScore}/10`,
      `- **Score Difference:** ${summary.scoreDifference > 0 ? '+' : ''}${summary.scoreDifference}`,
      `- **Pass Rate:** ${summary.passRate}`,
      `- **Passed:** ${summary.passed}`,
      `- **Failed:** ${summary.failed}`,
      '',
      '*For detailed analysis, see the full audit report.*',
      '',
    ].join('\n');

    writeFileSync(filePath, report, 'utf-8');
    return filePath;
  }
}

