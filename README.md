# Gemini Prompt Engineering & Testing Environment

A comprehensive workspace for building, testing, and iterating on Google Gemini prompts with automated testing, result comparison, and analysis tools.

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up your environment:**
   ```bash
   cp env.example .env
   # Edit .env and add your GEMINI_API_KEY
   ```

3. **Initialize project structure:**
   ```bash
   npm run init
   ```

4. **Run your first test:**
   ```bash
   npm test
   ```

## 📁 Project Structure

```
prompt-engineering/
├── src/                    # Source code
│   ├── cli.js             # CLI interface
│   ├── gemini-client.js   # Gemini API wrapper
│   ├── prompt-manager.js  # Prompt file management
│   ├── test-manager.js    # Test case management
│   ├── results-manager.js # Results storage & analysis
│   └── config.js          # Configuration management
├── prompts/                # Your prompt files (.txt, .md, .prompt)
├── test-materials/         # Test case files (.json)
├── outputs/                # Test results and outputs
├── .env                    # Environment variables (create from env.example)
└── package.json           # Dependencies and scripts
```

## 📝 Critical IDs & Names

- **Gemini API Key**: Store in `.env` as `GEMINI_API_KEY`
- **Default Model**: `gemini-1.5-pro` (configurable in `.env`)
- **Output Directory**: `outputs/` (configurable)

## ✅ Key Features

- **Prompt Management**: Version-controlled prompt files with metadata extraction
- **Test Case System**: JSON-based test cases with custom evaluators
- **Automated Testing**: Run prompts against multiple test cases
- **Result Comparison**: Compare different prompt versions or test runs
- **Performance Metrics**: Track tokens, duration, pass rates
- **CLI Interface**: Easy-to-use command-line tools

## 🎯 Usage

### Initialize Project
```bash
npm run init
```
Creates directory structure and sample files.

### Test a Prompt
```bash
# Interactive mode - select prompt and test file
npm test

# Test specific prompt and test file
npm test -- --prompt my-prompt.txt --test my-tests.json

# Test all prompts against all test files
npm run test:all
```

### Compare Results
```bash
npm run compare
```
Compare two result files side-by-side.

### Analyze All Results
```bash
npm run analyze
```
View summary statistics for all test runs.

## 📋 Creating Prompts

Create prompt files in the `prompts/` directory. Supported formats: `.txt`, `.md`, `.prompt`

**Example:** `prompts/summarization-prompt.txt`
```
You are an expert at summarizing text. Please provide a concise summary of the following:

{input}

Summary:
```

**Versioning:** Use `-v2`, `-v3` suffixes for versioned prompts:
- `my-prompt-v1.txt`
- `my-prompt-v2.txt`

## 🧪 Creating Test Cases

Create test case files in `test-materials/` directory as JSON files.

**Example:** `test-materials/summarization-tests.json`
```json
{
  "testCases": [
    {
      "name": "Short Text Summary",
      "input": "The quick brown fox jumps over the lazy dog.",
      "expected": "fox",
      "evaluator": null
    },
    {
      "name": "Long Text Summary",
      "input": "A very long article about artificial intelligence...",
      "expected": "artificial intelligence",
      "evaluator": null
    },
    {
      "name": "Custom Evaluation",
      "input": "Test input",
      "expected": null,
      "evaluator": "(response) => response.length > 100 && response.includes('summary')"
    }
  ]
}
```

### Test Case Properties

- **name** (string): Test case identifier
- **input** (string): Input text to append to prompt
- **expected** (string|RegExp|Function): Expected output for evaluation
- **evaluator** (Function|null): Custom evaluation function
- **options** (Object|null): Override generation config (temperature, etc.)

### Evaluation Methods

1. **String Match**: `"expected": "keyword"` - Checks if response contains keyword (case-insensitive)
2. **Regex Match**: `"expected": /pattern/` - Tests response against regex pattern
3. **Custom Function**: `"evaluator": (response) => boolean` - Custom evaluation logic

## ⚙️ Configuration

Edit `.env` file to configure:

```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-1.5-pro
GEMINI_TEMPERATURE=0.7
GEMINI_MAX_TOKENS=2048
GEMINI_TOP_P=0.95
GEMINI_TOP_K=40
```

### Available Models
- `gemini-pro`
- `gemini-pro-vision`
- `gemini-1.5-pro`
- `gemini-1.5-flash`

## 📊 Understanding Results

Test results are saved as JSON files in `outputs/` directory with:

- **Prompt**: Prompt name and metadata
- **Results**: Array of test case results
- **Summary**: Statistics (pass rate, tokens, duration)
- **Metadata**: Timestamp, model used, configuration

### Result Structure
```json
{
  "prompt": "my-prompt",
  "timestamp": "2025-01-XX...",
  "metadata": {...},
  "results": [
    {
      "text": "Generated response...",
      "testCase": "Test Case 1",
      "passed": true,
      "duration": 1234,
      "usage": {
        "promptTokens": 50,
        "completionTokens": 100,
        "totalTokens": 150
      }
    }
  ],
  "summary": {
    "total": 5,
    "passed": 4,
    "failed": 1,
    "passRate": "80%",
    "averageDuration": 1200,
    "totalTokens": 750
  }
}
```

## 🔄 Workflow

1. **Create/Edit Prompts**: Add or modify prompts in `prompts/`
2. **Define Test Cases**: Create JSON test files in `test-materials/`
3. **Run Tests**: Execute `npm test` to test prompts
4. **Review Results**: Check `outputs/` directory for detailed results
5. **Compare Versions**: Use `npm run compare` to compare different runs
6. **Iterate**: Refine prompts based on results and repeat

## ⚠️ Struggles & Gotchas

- **API Key**: Must be set in `.env` file before running tests
- **Test File Format**: Test files must be valid JSON with `testCases` array
- **Prompt Variables**: Use `{input}` placeholder in prompts for test case inputs
- **Rate Limits**: Be aware of Gemini API rate limits for large test suites
- **Token Costs**: Monitor token usage in results to manage API costs

## 🚨 Quality Enforcement

This project uses automated quality gates:
- **Pre-commit hooks**: Block commits with linting/testing errors
- **GitHub Actions**: Automated CI/CD quality verification
- **PR Templates**: Mandatory technical + testing reviews
- **Branch Protection**: No direct pushes to main branch

## 📚 Best Practices

- **Version Control**: Use version suffixes (`-v1`, `-v2`) for prompt iterations
- **Consistent Tests**: Keep test cases consistent across prompt versions for fair comparison
- **Documentation**: Document prompt changes and rationale
- **Evaluation**: Use custom evaluators for complex validation logic
- **Performance**: Track token usage and response times to optimize costs
- **Iteration**: Compare results systematically to identify improvements

## 🔗 Resources

- [Google Gemini API Documentation](https://ai.google.dev/docs)
- [Gemini Models Overview](https://ai.google.dev/models/gemini)
- [Prompt Engineering Guide](https://ai.google.dev/docs/prompt_intro)

## 📄 License

MIT
