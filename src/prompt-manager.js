import { readFileSync, readdirSync, statSync, writeFileSync } from 'fs';
import { join, extname } from 'path';
import { Config } from './config.js';

/**
 * Manages prompt files and versions
 */
export class PromptManager {
  constructor() {
    this.promptsDir = join(Config.rootDir, Config.promptsDir);
  }

  /**
   * Load a prompt from a file
   * @param {string} filename - Name of the prompt file
   * @returns {string} The prompt content
   */
  loadPrompt(filename) {
    const filePath = join(this.promptsDir, filename);
    try {
      return readFileSync(filePath, 'utf-8').trim();
    } catch (error) {
      throw new Error(`Failed to load prompt file ${filename}: ${error.message}`);
    }
  }

  /**
   * List all available prompt files
   * @returns {Array} Array of prompt filenames
   */
  listPrompts() {
    try {
      const files = readdirSync(this.promptsDir);
      return files.filter(file => {
        const filePath = join(this.promptsDir, file);
        return statSync(filePath).isFile() && 
               ['.txt', '.md', '.prompt'].includes(extname(file));
      });
    } catch (error) {
      return [];
    }
  }

  /**
   * Get prompt metadata from filename
   * @param {string} filename - Prompt filename
   * @returns {Object} Metadata object
   */
  getPromptMetadata(filename) {
    // Handle formats like: GC_V2.0.txt, GC_V2.0, GC-v2.0.txt, GC-v1.txt
    const versionMatch = filename.match(/^(.+?)[_\-]?v(\d+\.\d+)(?:\.[^.]+)?$/i);
    if (versionMatch) {
      return {
        name: versionMatch[1],
        version: versionMatch[2],
        filename,
      };
    }
    
    // Fallback: try to extract version from filename
    const fallbackMatch = filename.match(/^(.+?)(?:-v(\d+))?(?:\.[^.]+)?$/);
    return {
      name: fallbackMatch ? fallbackMatch[1] : filename.replace(/\.[^.]+$/, ''),
      version: fallbackMatch && fallbackMatch[2] ? `${fallbackMatch[2]}.0` : null,
      filename,
    };
  }

  /**
   * Save a new prompt version
   * @param {string} baseFilename - Base filename (e.g., "GC_V2.0.txt")
   * @param {string} promptText - New prompt text
   * @returns {string} New filename
   */
  savePromptVersion(baseFilename, promptText) {
    const metadata = this.getPromptMetadata(baseFilename);
    const ext = baseFilename.match(/\.[^.]+$/) ? baseFilename.match(/\.[^.]+$/)[0] : '.txt';
    
    // Extract version number
    let newVersion;
    if (metadata.version) {
      // Increment version (e.g., 2.0 -> 2.1)
      const versionParts = metadata.version.split('.');
      const major = parseInt(versionParts[0], 10);
      const minor = parseInt(versionParts[1] || '0', 10) + 1;
      newVersion = `${major}.${minor}`;
    } else {
      // No version found, start at 1.0
      newVersion = '1.0';
    }

    // Use underscore format if original had underscore, otherwise use dash
    const separator = baseFilename.includes('_V') || baseFilename.includes('_v') ? '_V' : '-v';
    const newFilename = `${metadata.name}${separator}${newVersion}${ext}`;
    const filePath = join(this.promptsDir, newFilename);
    
    writeFileSync(filePath, promptText, 'utf-8');
    
    return newFilename;
  }
}

