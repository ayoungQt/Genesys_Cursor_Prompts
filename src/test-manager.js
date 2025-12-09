import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';
import { Config } from './config.js';

/**
 * Manages test materials and test cases
 */
export class TestManager {
  constructor() {
    this.testMaterialsDir = join(Config.rootDir, Config.testMaterialsDir);
  }

  /**
   * Load test cases from a JSON file
   * @param {string} filename - Name of the test file
   * @returns {Array} Array of test case objects
   */
  loadTestCases(filename) {
    const filePath = join(this.testMaterialsDir, filename);
    try {
      const content = readFileSync(filePath, 'utf-8');
      const data = JSON.parse(content);
      
      // Support both array format and object with testCases property
      if (Array.isArray(data)) {
        return data;
      } else if (data.testCases && Array.isArray(data.testCases)) {
        return data.testCases;
      } else {
        throw new Error('Invalid test file format. Expected array or object with testCases property.');
      }
    } catch (error) {
      throw new Error(`Failed to load test file ${filename}: ${error.message}`);
    }
  }

  /**
   * List all available test files
   * @returns {Array} Array of test filenames
   */
  listTestFiles() {
    try {
      const files = readdirSync(this.testMaterialsDir);
      return files.filter(file => {
        const filePath = join(this.testMaterialsDir, file);
        return statSync(filePath).isFile() && extname(file) === '.json';
      });
    } catch (error) {
      return [];
    }
  }

  /**
   * Load test material (text file, document, etc.)
   * @param {string} filename - Name of the test material file
   * @returns {string} The test material content
   */
  loadTestMaterial(filename) {
    const filePath = join(this.testMaterialsDir, filename);
    try {
      return readFileSync(filePath, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to load test material ${filename}: ${error.message}`);
    }
  }
}



