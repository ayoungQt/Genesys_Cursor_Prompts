# Quick Start Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up API Key

1. Copy the example environment file:
   ```bash
   cp env.example .env
   ```

2. Edit `.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```

   Get your API key from: https://aistudio.google.com/app/apikey

## Step 3: Initialize Project

```bash
npm run init
```

This creates:
- `prompts/` directory with a sample prompt
- `test-materials/` directory with sample test cases
- `outputs/` directory for results

## Step 4: Run Your First Test

```bash
npm test
```

Follow the interactive prompts to select a prompt and test file.

## Example: Creating Your First Prompt

1. Create a file `prompts/my-prompt.txt`:
   ```
   You are a helpful assistant. Please answer the following question:

   {input}
   ```

2. Create a test file `test-materials/my-tests.json`:
   ```json
   {
     "testCases": [
       {
         "name": "Simple Question",
         "input": "What is 2+2?",
         "expected": "4",
         "evaluator": null
       }
     ]
   }
   ```

3. Run the test:
   ```bash
   npm test -- --prompt my-prompt.txt --test my-tests.json
   ```

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the sample files created by `npm run init`
- Create your own prompts and test cases
- Use `npm run compare` to compare different prompt versions
- Use `npm run analyze` to review all test results



