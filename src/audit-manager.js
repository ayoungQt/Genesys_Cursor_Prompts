import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';
import { parse } from 'csv-parse/sync';
import { Config } from './config.js';

/**
 * Manages CSV audit files - parsing only, no analysis logic
 */
export class AuditManager {
  constructor() {
    this.auditsDir = join(Config.rootDir, 'audits');
  }

  /**
   * Load and parse a CSV audit file
   * @param {string} filename - Name of the CSV file
   * @returns {Array} Array of parsed audit records
   */
  loadAuditFile(filename) {
    const filePath = join(this.auditsDir, filename);
    try {
      const content = readFileSync(filePath, 'utf-8');
      const records = parse(content, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });

      // Normalize column names (handle variations)
      return records.map(record => ({
        accountNumber: record['Acct #'] || record['Account Number'] || record['Account'] || '',
        transcript: record['Transcript'] || record['transcript'] || '',
        callOrChat: record['Call or Chat?'] || record['Call or Chat'] || record['Type'] || '',
        aiSummary: record['GC Agent CoPilot Summary'] || record['AI Summary'] || record['Summary'] || '',
        qualityAssessment: record['In your opinion, was the AI summary good enough for the next CSS Agent to understand what happened?'] || 
                          record['Quality Assessment'] || record['Quality'] || '',
        failureReasons: record['If not, why?'] || record['Failure Reasons'] || record['Why'] || '',
        humanNotes: record['What you submitted into Salesforce'] || record['Human Notes'] || record['Salesforce Notes'] || '',
        rawRecord: record, // Keep original for reference
      }));
    } catch (error) {
      throw new Error(`Failed to load audit file ${filename}: ${error.message}`);
    }
  }

  /**
   * List all available CSV audit files
   * @returns {Array} Array of CSV filenames
   */
  listAuditFiles() {
    try {
      const files = readdirSync(this.auditsDir);
      return files.filter(file => {
        const filePath = join(this.auditsDir, file);
        return statSync(filePath).isFile() && 
               ['.csv'].includes(extname(file));
      });
    } catch (error) {
      return [];
    }
  }

  /**
   * Validate audit data structure
   * @param {Array} records - Parsed audit records
   * @returns {Object} Validation result with isValid flag and errors array
   */
  validateAuditData(records) {
    const errors = [];
    const warnings = [];
    
    if (!Array.isArray(records) || records.length === 0) {
      errors.push('No records found in audit file');
      return { isValid: false, errors, warnings };
    }

    records.forEach((record, index) => {
      // Transcript is optional - warn but don't error
      if (!record.transcript || record.transcript.trim() === '' || record.transcript === 'N/A') {
        warnings.push(`Record ${index + 1}: No transcript provided - analysis will be based on summaries only`);
      }
      
      // AI summary and human notes are required for comparison
      if (!record.aiSummary || record.aiSummary.trim() === '') {
        errors.push(`Record ${index + 1}: Missing AI summary (required)`);
      }
      
      if (!record.humanNotes || record.humanNotes.trim() === '') {
        errors.push(`Record ${index + 1}: Missing human-written Salesforce notes (required)`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}

