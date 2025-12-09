import { writeFileSync, readFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { Config } from './config.js';

/**
 * Manages test results and output files
 */
export class ResultsManager {
  constructor() {
    this.outputDir = join(Config.rootDir, Config.outputDir);
    this.ensureOutputDir();
  }

  ensureOutputDir() {
    if (!existsSync(this.outputDir)) {
      mkdirSync(this.outputDir, { recursive: true });
    }
  }

  /**
   * Save test results to a file
   * @param {string} promptName - Name of the prompt
   * @param {Array} results - Test results
   * @param {Object} metadata - Additional metadata
   * @returns {string} Path to saved file
   */
  saveResults(promptName, results, metadata = {}) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${promptName}-${timestamp}.json`;
    const filePath = join(this.outputDir, filename);

    const output = {
      prompt: promptName,
      timestamp: new Date().toISOString(),
      metadata,
      results,
      summary: this.generateSummary(results),
    };

    writeFileSync(filePath, JSON.stringify(output, null, 2), 'utf-8');
    return filePath;
  }

  /**
   * Generate summary statistics from results
   * @param {Array} results - Test results
   * @returns {Object} Summary statistics
   */
  generateSummary(results) {
    const total = results.length;
    const passed = results.filter(r => r.passed === true).length;
    const failed = results.filter(r => r.passed === false).length;
    const errors = results.filter(r => r.error).length;
    const totalDuration = results.reduce((sum, r) => sum + (r.duration || 0), 0);
    const totalTokens = results.reduce((sum, r) => sum + (r.usage?.totalTokens || 0), 0);

    return {
      total,
      passed,
      failed,
      errors,
      passRate: total > 0 ? ((passed / total) * 100).toFixed(2) + '%' : '0%',
      averageDuration: total > 0 ? Math.round(totalDuration / total) : 0,
      totalTokens,
    };
  }

  /**
   * Load a results file
   * @param {string} filename - Name of the results file
   * @returns {Object} Results data
   */
  loadResults(filename) {
    const filePath = join(this.outputDir, filename);
    try {
      const content = readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      throw new Error(`Failed to load results file ${filename}: ${error.message}`);
    }
  }

  /**
   * List all results files
   * @returns {Array} Array of results filenames
   */
  listResults() {
    try {
      return readdirSync(this.outputDir).filter(file => file.endsWith('.json'));
    } catch (error) {
      return [];
    }
  }

  /**
   * Compare two result sets
   * @param {string} file1 - First results filename
   * @param {string} file2 - Second results filename
   * @returns {Object} Comparison data
   */
  compareResults(file1, file2) {
    const results1 = this.loadResults(file1);
    const results2 = this.loadResults(file2);

    return {
      file1: {
        name: file1,
        summary: results1.summary,
      },
      file2: {
        name: file2,
        summary: results2.summary,
      },
      differences: {
        passRate: parseFloat(results1.summary.passRate) - parseFloat(results2.summary.passRate),
        averageDuration: results1.summary.averageDuration - results2.summary.averageDuration,
        totalTokens: results1.summary.totalTokens - results2.summary.totalTokens,
      },
    };
  }
}



