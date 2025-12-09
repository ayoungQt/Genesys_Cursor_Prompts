import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config();

/**
 * Configuration manager for Gemini prompt testing environment
 */
export class Config {
  static get apiKey() {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === 'your_api_key_here') {
      throw new Error(
        'GEMINI_API_KEY not set. Please create a .env file with your Gemini API key.'
      );
    }
    return key;
  }

  static get model() {
    return process.env.GEMINI_MODEL || 'gemini-1.5-pro';
  }

  static get temperature() {
    return parseFloat(process.env.GEMINI_TEMPERATURE || '0.7');
  }

  static get maxTokens() {
    return parseInt(process.env.GEMINI_MAX_TOKENS || '2048', 10);
  }

  static get topP() {
    return parseFloat(process.env.GEMINI_TOP_P || '0.95');
  }

  static get topK() {
    return parseInt(process.env.GEMINI_TOP_K || '40', 10);
  }

  static get outputDir() {
    return process.env.OUTPUT_DIR || 'outputs';
  }

  static get promptsDir() {
    return process.env.PROMPTS_DIR || 'prompts';
  }

  static get testMaterialsDir() {
    return process.env.TEST_MATERIALS_DIR || 'test-materials';
  }

  static get rootDir() {
    return join(__dirname, '..');
  }

  static getGenerationConfig() {
    return {
      temperature: this.temperature,
      maxOutputTokens: this.maxTokens,
      topP: this.topP,
      topK: this.topK,
    };
  }
}



