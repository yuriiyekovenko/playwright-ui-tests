import { defineConfig } from 'allure';

export default defineConfig({
    name: 'SauceDemo UI Tests',
    output: './allure-report',
    resultsDir: './allure-results',
    historyPath: './allure-history/history.jsonl',
});
