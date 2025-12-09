import { GoogleGenerativeAI } from '@google/generative-ai';
import { Config } from './config.js';

/**
 * Gemini API client wrapper for prompt testing
 */
export class GeminiClient {
  constructor() {
    this.genAI = new GoogleGenerativeAI(Config.apiKey);
    this.model = this.genAI.getGenerativeModel({
      model: Config.model,
      generationConfig: Config.getGenerationConfig(),
    });
  }

  /**
   * Generate a response from Gemini
   * @param {string} prompt - The prompt to send
   * @param {Object} options - Additional options
   * @param {Array} options.images - Array of image data (base64 or File)
   * @param {Object} options.generationConfig - Override generation config
   * @returns {Promise<Object>} Response object with text and metadata
   */
  async generate(prompt, options = {}) {
    try {
      const startTime = Date.now();
      
      // Build the request
      const request = {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      };

      // Add images if provided
      if (options.images && options.images.length > 0) {
        request.contents[0].parts.push(
          ...options.images.map(img => ({
            inlineData: {
              data: img.data || img,
              mimeType: img.mimeType || 'image/jpeg',
            },
          }))
        );
      }

      // Override generation config if provided
      const generationConfig = options.generationConfig || Config.getGenerationConfig();
      
      const result = await this.model.generateContent({
        contents: request.contents,
        generationConfig,
      });

      const response = await result.response;
      const text = response.text();
      const endTime = Date.now();

      return {
        text,
        prompt,
        model: Config.model,
        timestamp: new Date().toISOString(),
        duration: endTime - startTime,
        usage: {
          promptTokens: response.usageMetadata?.promptTokenCount || 0,
          completionTokens: response.usageMetadata?.completionTokenCount || 0,
          totalTokens: response.usageMetadata?.totalTokenCount || 0,
        },
        finishReason: response.candidates?.[0]?.finishReason || 'unknown',
      };
    } catch (error) {
      throw new Error(`Gemini API error: ${error.message}`);
    }
  }

  /**
   * Test a prompt against multiple test cases
   * @param {string} prompt - The prompt to test
   * @param {Array} testCases - Array of test case objects
   * @returns {Promise<Array>} Array of test results
   */
  async testPrompt(prompt, testCases) {
    const results = [];
    
    for (const testCase of testCases) {
      try {
        // Combine prompt with test case input
        const fullPrompt = testCase.input 
          ? `${prompt}\n\nInput: ${testCase.input}`
          : prompt;

        const response = await this.generate(fullPrompt, testCase.options || {});
        
        results.push({
          ...response,
          testCase: testCase.name || 'unnamed',
          expected: testCase.expected,
          passed: testCase.expected 
            ? this.evaluateResponse(response.text, testCase.expected, testCase.evaluator)
            : null,
        });
      } catch (error) {
        results.push({
          testCase: testCase.name || 'unnamed',
          error: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return results;
  }

  /**
   * Evaluate a response against expected output
   * @param {string} response - The generated response
   * @param {string|RegExp|Function} expected - Expected output or evaluator
   * @param {Function} customEvaluator - Custom evaluation function
   * @returns {boolean} Whether the response matches expectations
   */
  evaluateResponse(response, expected, customEvaluator) {
    if (customEvaluator && typeof customEvaluator === 'function') {
      return customEvaluator(response);
    }

    if (typeof expected === 'function') {
      return expected(response);
    }

    if (expected instanceof RegExp) {
      return expected.test(response);
    }

    if (typeof expected === 'string') {
      return response.toLowerCase().includes(expected.toLowerCase());
    }

    return false;
  }
}



