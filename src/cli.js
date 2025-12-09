import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import { GeminiClient } from './gemini-client.js';
import { PromptManager } from './prompt-manager.js';
import { TestManager } from './test-manager.js';
import { ResultsManager } from './results-manager.js';
import { AuditManager } from './audit-manager.js';
import { AuditAnalyzer } from './audit-analyzer.js';
import { ReportGenerator } from './report-generator.js';
import { Config } from './config.js';
import { mkdirSync, existsSync, writeFileSync } from 'fs';
import { join } from 'path';

const program = new Command();

program
  .name('gemini-prompt-tester')
  .description('CLI tool for testing Gemini prompts against test materials')
  .version('1.0.0');

// Initialize project structure
program
  .command('init')
  .description('Initialize project directories and sample files')
  .action(async () => {
    console.log(chalk.blue('🚀 Initializing Gemini Prompt Testing Environment...\n'));

    const dirs = [
      Config.promptsDir,
      Config.testMaterialsDir,
      Config.outputDir,
    ];

    dirs.forEach(dir => {
      const fullPath = join(Config.rootDir, dir);
      if (!existsSync(fullPath)) {
        mkdirSync(fullPath, { recursive: true });
        console.log(chalk.green(`✓ Created directory: ${dir}`));
      } else {
        console.log(chalk.yellow(`- Directory already exists: ${dir}`));
      }
    });

    // Create sample prompt
    const samplePromptPath = join(Config.rootDir, Config.promptsDir, 'sample-prompt.txt');
    if (!existsSync(samplePromptPath)) {
      writeFileSync(samplePromptPath, `You are a helpful AI assistant. Please analyze the following input and provide a structured response.

Input: {input}

Please provide:
1. A summary
2. Key insights
3. Recommendations
`, 'utf-8');
      console.log(chalk.green(`✓ Created sample prompt: prompts/sample-prompt.txt`));
    }

    // Create sample test file
    const sampleTestPath = join(Config.rootDir, Config.testMaterialsDir, 'sample-tests.json');
    if (!existsSync(sampleTestPath)) {
      const sampleTests = {
        testCases: [
          {
            name: 'Test Case 1',
            input: 'Analyze the benefits of remote work',
            expected: 'summary',
            evaluator: null,
          },
          {
            name: 'Test Case 2',
            input: 'What are the main challenges of AI?',
            expected: 'challenges',
            evaluator: null,
          },
        ],
      };
      writeFileSync(sampleTestPath, JSON.stringify(sampleTests, null, 2), 'utf-8');
      console.log(chalk.green(`✓ Created sample test file: test-materials/sample-tests.json`));
    }

    console.log(chalk.blue('\n✅ Initialization complete!'));
    console.log(chalk.yellow('\nNext steps:'));
    console.log('1. Add your GEMINI_API_KEY to .env file');
    console.log('2. Create prompts in the prompts/ directory');
    console.log('3. Create test cases in test-materials/ directory');
    console.log('4. Run: npm test');
  });

// Test command
program
  .command('test')
  .description('Test a prompt against test materials')
  .option('-p, --prompt <filename>', 'Prompt file to test')
  .option('-t, --test <filename>', 'Test file to use')
  .option('-a, --all', 'Test all prompts')
  .action(async (options) => {
    try {
      const client = new GeminiClient();
      const promptManager = new PromptManager();
      const testManager = new TestManager();
      const resultsManager = new ResultsManager();

      if (options.all) {
        // Test all prompts
        const prompts = promptManager.listPrompts();
        const testFiles = testManager.listTestFiles();

        if (prompts.length === 0) {
          console.log(chalk.red('No prompts found. Create prompts in the prompts/ directory.'));
          return;
        }

        if (testFiles.length === 0) {
          console.log(chalk.red('No test files found. Create test files in test-materials/ directory.'));
          return;
        }

        for (const promptFile of prompts) {
          const prompt = promptManager.loadPrompt(promptFile);
          const metadata = promptManager.getPromptMetadata(promptFile);

          for (const testFile of testFiles) {
            console.log(chalk.blue(`\nTesting ${promptFile} with ${testFile}...`));
            const testCases = testManager.loadTestCases(testFile);
            const results = await client.testPrompt(prompt, testCases);
            const savedPath = resultsManager.saveResults(
              `${metadata.name}-${testFile.replace('.json', '')}`,
              results,
              { promptFile, testFile, ...metadata }
            );
            console.log(chalk.green(`✓ Results saved to: ${savedPath}`));
            console.log(chalk.cyan(`  Summary: ${resultsManager.generateSummary(results).passRate} pass rate`));
          }
        }
      } else {
        // Interactive mode
        const prompts = promptManager.listPrompts();
        const testFiles = testManager.listTestFiles();

        if (prompts.length === 0 || testFiles.length === 0) {
          console.log(chalk.red('Please run "npm run init" first to set up the project structure.'));
          return;
        }

        const answers = await inquirer.prompt([
          {
            type: 'list',
            name: 'prompt',
            message: 'Select a prompt to test:',
            choices: prompts,
            when: !options.prompt,
          },
          {
            type: 'list',
            name: 'test',
            message: 'Select a test file:',
            choices: testFiles,
            when: !options.test,
          },
        ]);

        const promptFile = options.prompt || answers.prompt;
        const testFile = options.test || answers.test;

        console.log(chalk.blue(`\nLoading prompt: ${promptFile}`));
        const prompt = promptManager.loadPrompt(promptFile);
        const metadata = promptManager.getPromptMetadata(promptFile);

        console.log(chalk.blue(`Loading test cases: ${testFile}`));
        const testCases = testManager.loadTestCases(testFile);

        console.log(chalk.blue(`\nRunning ${testCases.length} test cases...\n`));

        const results = await client.testPrompt(prompt, testCases);

        // Display results
        results.forEach((result, index) => {
          if (result.error) {
            console.log(chalk.red(`✗ ${result.testCase}: ERROR - ${result.error}`));
          } else {
            const status = result.passed === true ? chalk.green('✓') : 
                          result.passed === false ? chalk.red('✗') : chalk.yellow('?');
            console.log(`${status} ${result.testCase} (${result.duration}ms, ${result.usage?.totalTokens || 0} tokens)`);
          }
        });

        const summary = resultsManager.generateSummary(results);
        console.log(chalk.cyan(`\nSummary:`));
        console.log(`  Total: ${summary.total}`);
        console.log(`  Passed: ${summary.passed}`);
        console.log(`  Failed: ${summary.failed}`);
        console.log(`  Errors: ${summary.errors}`);
        console.log(`  Pass Rate: ${summary.passRate}`);
        console.log(`  Avg Duration: ${summary.averageDuration}ms`);
        console.log(`  Total Tokens: ${summary.totalTokens}`);

        const savedPath = resultsManager.saveResults(
          `${metadata.name}-${testFile.replace('.json', '')}`,
          results,
          { promptFile, testFile, ...metadata }
        );
        console.log(chalk.green(`\n✓ Results saved to: ${savedPath}`));
      }
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Compare command
program
  .command('compare')
  .description('Compare results from different test runs')
  .action(async () => {
    const resultsManager = new ResultsManager();
    const results = resultsManager.listResults();

    if (results.length < 2) {
      console.log(chalk.red('Need at least 2 result files to compare.'));
      return;
    }

    const answer1 = await inquirer.prompt([
      {
        type: 'list',
        name: 'file1',
        message: 'Select first result file:',
        choices: results,
      },
    ]);

    const answer2 = await inquirer.prompt([
      {
        type: 'list',
        name: 'file2',
        message: 'Select second result file:',
        choices: results.filter(f => f !== answer1.file1),
      },
    ]);

    const answers = { ...answer1, ...answer2 };

    const comparison = resultsManager.compareResults(answers.file1, answers.file2);

    console.log(chalk.blue('\n📊 Comparison Results\n'));
    console.log(chalk.cyan(`${answers.file1}:`));
    console.log(`  Pass Rate: ${comparison.file1.summary.passRate}`);
    console.log(`  Avg Duration: ${comparison.file1.summary.averageDuration}ms`);
    console.log(`  Total Tokens: ${comparison.file1.summary.totalTokens}`);

    console.log(chalk.cyan(`\n${answers.file2}:`));
    console.log(`  Pass Rate: ${comparison.file2.summary.passRate}`);
    console.log(`  Avg Duration: ${comparison.file2.summary.averageDuration}ms`);
    console.log(`  Total Tokens: ${comparison.file2.summary.totalTokens}`);

    console.log(chalk.yellow('\n📈 Differences:'));
    console.log(`  Pass Rate: ${comparison.differences.passRate > 0 ? '+' : ''}${comparison.differences.passRate.toFixed(2)}%`);
    console.log(`  Avg Duration: ${comparison.differences.averageDuration > 0 ? '+' : ''}${comparison.differences.averageDuration}ms`);
    console.log(`  Total Tokens: ${comparison.differences.totalTokens > 0 ? '+' : ''}${comparison.differences.totalTokens}`);
  });

// Analyze command
program
  .command('analyze')
  .description('Analyze all test results')
  .action(async () => {
    const resultsManager = new ResultsManager();
    const results = resultsManager.listResults();

    if (results.length === 0) {
      console.log(chalk.red('No results found. Run tests first.'));
      return;
    }

    console.log(chalk.blue(`\n📊 Analysis of ${results.length} test result(s)\n`));

    results.forEach(filename => {
      try {
        const data = resultsManager.loadResults(filename);
        console.log(chalk.cyan(`\n${filename}:`));
        console.log(`  Prompt: ${data.prompt}`);
        console.log(`  Timestamp: ${data.timestamp}`);
        console.log(`  Pass Rate: ${data.summary.passRate}`);
        console.log(`  Avg Duration: ${data.summary.averageDuration}ms`);
        console.log(`  Total Tokens: ${data.summary.totalTokens}`);
      } catch (error) {
        console.log(chalk.red(`  Error loading ${filename}: ${error.message}`));
      }
    });
  });

// Audit command - Analyze CSV audit files using Gemini
program
  .command('audit')
  .description('Analyze CSV audit files using Gemini for holistic evaluation')
  .option('-f, --file <filename>', 'CSV audit file to analyze')
  .action(async (options) => {
    try {
      const auditManager = new AuditManager();
      const auditAnalyzer = new AuditAnalyzer();
      const reportGenerator = new ReportGenerator();

      const auditFiles = auditManager.listAuditFiles();
      
      if (auditFiles.length === 0) {
        console.log(chalk.red('No CSV audit files found in audits/ directory.'));
        console.log(chalk.yellow('Please place your CSV audit files in the audits/ directory.'));
        return;
      }

      let selectedFile = options.file;
      if (!selectedFile) {
        const answer = await inquirer.prompt([
          {
            type: 'list',
            name: 'file',
            message: 'Select an audit file to analyze:',
            choices: auditFiles,
          },
        ]);
        selectedFile = answer.file;
      }

      if (!auditFiles.includes(selectedFile)) {
        console.log(chalk.red(`File ${selectedFile} not found.`));
        return;
      }

      console.log(chalk.blue(`\n📊 Loading audit file: ${selectedFile}`));
      const records = auditManager.loadAuditFile(selectedFile);
      
      const validation = auditManager.validateAuditData(records);
      if (validation.warnings && validation.warnings.length > 0) {
        console.log(chalk.yellow('⚠️  Validation warnings:'));
        validation.warnings.forEach(warn => console.log(chalk.yellow(`  - ${warn}`)));
      }
      if (!validation.isValid) {
        console.log(chalk.red('❌ Validation errors:'));
        validation.errors.forEach(err => console.log(chalk.red(`  - ${err}`)));
        console.log(chalk.red('\nCannot proceed with invalid data.'));
        return;
      }

      console.log(chalk.blue(`Found ${records.length} test cases.`));
      console.log(chalk.blue('\n🤖 Starting Gemini-powered analysis...\n'));

      // Analyze each test case
      const analyses = [];
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        console.log(chalk.cyan(`Analyzing case ${i + 1}/${records.length}...`));
        console.log(chalk.gray('  ⏳ Calling Gemini API (this may take 15-30 seconds)...'));
        
        try {
          const analysis = await auditAnalyzer.analyzeTestCase(record);
          analyses.push(analysis);
          
          const baselineScore = analysis.baseline.score !== null ? `${analysis.baseline.score}/10` : 'N/A';
          const aiScore = analysis.aiOutput.score !== null ? `${analysis.aiOutput.score}/10` : 'N/A';
          console.log(chalk.green(`  ✓ Complete! Baseline: ${baselineScore}, AI: ${aiScore}`));
        } catch (error) {
          console.log(chalk.red(`  ✗ Error: ${error.message}`));
          console.log(chalk.yellow(`  ⚠️  Continuing with remaining cases...`));
        }
      }

      if (analyses.length === 0) {
        console.log(chalk.red('\nNo analyses completed. Cannot generate report.'));
        return;
      }

      console.log(chalk.blue('\n🔍 Analyzing patterns across all cases...'));
      console.log(chalk.gray('  ⏳ Calling Gemini API (this may take 20-40 seconds)...'));
      const patterns = await auditAnalyzer.analyzePatterns(analyses);
      console.log(chalk.green('  ✓ Pattern analysis complete!'));

      console.log(chalk.blue('\n💡 Generating recommendations...'));
      console.log(chalk.gray('  ⏳ Calling Gemini API (this may take 20-40 seconds)...'));
      const recommendations = await auditAnalyzer.generateRecommendations(analyses, patterns);
      console.log(chalk.green('  ✓ Recommendations generated!'));

      // Generate improved prompt
      const promptManager = new PromptManager();
      const prompts = promptManager.listPrompts();
      
      let selectedPromptFile = null;
      if (prompts.length > 0) {
        // Auto-select if only one prompt, otherwise ask
        if (prompts.length === 1) {
          selectedPromptFile = prompts[0];
          console.log(chalk.blue(`\n📝 Auto-selected prompt: ${selectedPromptFile}`));
        } else {
          const promptAnswer = await inquirer.prompt([
            {
              type: 'list',
              name: 'prompt',
              message: 'Which prompt should be improved based on this analysis?',
              choices: prompts,
            },
          ]);
          selectedPromptFile = promptAnswer.prompt;
        }

        console.log(chalk.blue(`\n🤖 Generating improved prompt based on analysis...`));
        console.log(chalk.gray('  ⏳ Calling Gemini API (this may take 30-60 seconds)...'));
        const currentPromptText = promptManager.loadPrompt(selectedPromptFile);
        
        try {
          const improvedPromptResult = await auditAnalyzer.generateImprovedPrompt(
            currentPromptText,
            analyses,
            patterns,
            recommendations
          );

          const newPromptFilename = promptManager.savePromptVersion(selectedPromptFile, improvedPromptResult.improvedPrompt);
          
          console.log(chalk.green(`\n✅ Improved prompt generated!`));
          console.log(chalk.cyan(`  New version: ${newPromptFilename}`));
          console.log(chalk.cyan(`\n  Key Improvements:`));
          const improvements = improvedPromptResult.keyImprovements.split('\n').filter(l => l.trim());
          improvements.slice(0, 5).forEach(imp => console.log(chalk.cyan(`    - ${imp.trim()}`)));
          
          // Add improved prompt to recommendations object for report
          recommendations.improvedPrompt = {
            filename: newPromptFilename,
            rationale: improvedPromptResult.rationale,
            keyImprovements: improvedPromptResult.keyImprovements,
            promptText: improvedPromptResult.improvedPrompt,
          };
        } catch (error) {
          console.log(chalk.yellow(`  ⚠️  Could not generate improved prompt: ${error.message}`));
        }
      } else {
        console.log(chalk.yellow('  ⚠️  No prompts found to improve. Skipping prompt generation.'));
      }

      console.log(chalk.blue('\n📝 Generating report...'));
      const reportPath = reportGenerator.generateReport(selectedFile, analyses, patterns, recommendations);

      console.log(chalk.green(`\n✅ Analysis complete!`));
      console.log(chalk.cyan(`\nSummary:`));
      console.log(`  Total Cases: ${patterns.summary.totalCases}`);
      console.log(`  Average Baseline Score: ${patterns.summary.avgBaselineScore}/10`);
      console.log(`  Average AI Score: ${patterns.summary.avgAIScore}/10`);
      console.log(`  Pass Rate: ${patterns.summary.passRate}`);
      console.log(chalk.green(`\n📄 Report saved to: ${reportPath}`));
      if (recommendations.improvedPrompt) {
        console.log(chalk.green(`📝 Improved prompt saved to: prompts/${recommendations.improvedPrompt.filename}`));
      }
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Audit compare command - Compare multiple audit files
program
  .command('audit:compare')
  .description('Compare results from multiple audit files')
  .action(async () => {
    try {
      const auditManager = new AuditManager();
      const auditFiles = auditManager.listAuditFiles();

      if (auditFiles.length < 2) {
        console.log(chalk.red('Need at least 2 audit files to compare.'));
        return;
      }

      const answers = await inquirer.prompt([
        {
          type: 'checkbox',
          name: 'files',
          message: 'Select audit files to compare (select 2 or more):',
          choices: auditFiles,
          validate: (input) => {
            if (input.length < 2) {
              return 'Please select at least 2 files';
            }
            return true;
          },
        },
      ]);

      console.log(chalk.blue(`\n📊 Comparing ${answers.files.length} audit files...\n`));

      const comparisons = [];
      for (const filename of answers.files) {
        console.log(chalk.cyan(`Analyzing ${filename}...`));
        const records = auditManager.loadAuditFile(filename);
        const auditAnalyzer = new AuditAnalyzer();
        
        const analyses = [];
        for (const record of records) {
          try {
            const analysis = await auditAnalyzer.analyzeTestCase(record);
            analyses.push(analysis);
          } catch (error) {
            console.log(chalk.yellow(`  ⚠️  Skipped case due to error: ${error.message}`));
          }
        }

        const patterns = await auditAnalyzer.analyzePatterns(analyses);
        comparisons.push({
          filename,
          summary: patterns.summary,
        });
      }

      console.log(chalk.blue('\n📈 Comparison Results:\n'));
      comparisons.forEach((comp, index) => {
        console.log(chalk.cyan(`${comp.filename}:`));
        console.log(`  Average AI Score: ${comp.summary.avgAIScore}/10`);
        console.log(`  Pass Rate: ${comp.summary.passRate}`);
        console.log(`  Total Cases: ${comp.summary.totalCases}`);
        if (index < comparisons.length - 1) console.log('');
      });
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Audit report command - Generate detailed report from existing analysis
program
  .command('audit:report')
  .description('Generate a detailed report from an audit file')
  .option('-f, --file <filename>', 'CSV audit file to generate report for')
  .action(async (options) => {
    try {
      const auditManager = new AuditManager();
      const auditAnalyzer = new AuditAnalyzer();
      const reportGenerator = new ReportGenerator();

      const auditFiles = auditManager.listAuditFiles();
      
      if (auditFiles.length === 0) {
        console.log(chalk.red('No CSV audit files found in audits/ directory.'));
        return;
      }

      let selectedFile = options.file;
      if (!selectedFile) {
        const answer = await inquirer.prompt([
          {
            type: 'list',
            name: 'file',
            message: 'Select an audit file to generate report for:',
            choices: auditFiles,
          },
        ]);
        selectedFile = answer.file;
      }

      console.log(chalk.blue(`\n📊 Generating comprehensive report for: ${selectedFile}`));
      console.log(chalk.yellow('This will analyze all cases using Gemini. This may take several minutes...\n'));

      const records = auditManager.loadAuditFile(selectedFile);
      console.log(chalk.blue(`Found ${records.length} test cases.\n`));

      // Analyze all cases
      const analyses = [];
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        process.stdout.write(chalk.cyan(`\rAnalyzing case ${i + 1}/${records.length}...`));
        
        try {
          const analysis = await auditAnalyzer.analyzeTestCase(record);
          analyses.push(analysis);
        } catch (error) {
          console.log(chalk.red(`\n  ✗ Error on case ${i + 1}: ${error.message}`));
        }
      }
      console.log(''); // New line after progress

      console.log(chalk.blue('\n🔍 Analyzing patterns...'));
      const patterns = await auditAnalyzer.analyzePatterns(analyses);

      console.log(chalk.blue('💡 Generating recommendations...'));
      const recommendations = await auditAnalyzer.generateRecommendations(analyses, patterns);

      // Generate improved prompt
      const promptManager = new PromptManager();
      const prompts = promptManager.listPrompts();
      
      let selectedPromptFile = null;
      if (prompts.length > 0) {
        // Auto-select if only one prompt, otherwise ask
        if (prompts.length === 1) {
          selectedPromptFile = prompts[0];
          console.log(chalk.blue(`\n📝 Auto-selected prompt: ${selectedPromptFile}`));
        } else {
          const promptAnswer = await inquirer.prompt([
            {
              type: 'list',
              name: 'prompt',
              message: 'Which prompt should be improved based on this analysis?',
              choices: prompts,
            },
          ]);
          selectedPromptFile = promptAnswer.prompt;
        }

        console.log(chalk.blue(`\n🤖 Generating improved prompt based on analysis...`));
        console.log(chalk.gray('  ⏳ Calling Gemini API (this may take 30-60 seconds)...'));
        const currentPromptText = promptManager.loadPrompt(selectedPromptFile);
        
        try {
          const improvedPromptResult = await auditAnalyzer.generateImprovedPrompt(
            currentPromptText,
            analyses,
            patterns,
            recommendations
          );

          const newPromptFilename = promptManager.savePromptVersion(selectedPromptFile, improvedPromptResult.improvedPrompt);
          
          console.log(chalk.green(`\n✅ Improved prompt generated!`));
          console.log(chalk.cyan(`  New version: ${newPromptFilename}`));
          
          // Add improved prompt to recommendations object for report
          recommendations.improvedPrompt = {
            filename: newPromptFilename,
            rationale: improvedPromptResult.rationale,
            keyImprovements: improvedPromptResult.keyImprovements,
            promptText: improvedPromptResult.improvedPrompt,
          };
        } catch (error) {
          console.log(chalk.yellow(`  ⚠️  Could not generate improved prompt: ${error.message}`));
        }
      } else {
        console.log(chalk.yellow('  ⚠️  No prompts found to improve. Skipping prompt generation.'));
      }

      console.log(chalk.blue('📝 Generating report...'));
      const reportPath = reportGenerator.generateReport(selectedFile, analyses, patterns, recommendations);

      console.log(chalk.green(`\n✅ Report generated successfully!`));
      console.log(chalk.green(`📄 Report saved to: ${reportPath}`));
      if (recommendations.improvedPrompt) {
        console.log(chalk.green(`📝 Improved prompt saved to: prompts/${recommendations.improvedPrompt.filename}`));
      }
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

program.parse();

