# Automated Testing Setup Guide

This directory contains end-to-end tests for the Bid Builder Suite application using Playwright.

## Installation

### 1. Install Playwright
```powershell
npm install --save-dev @playwright/test @playwright/test-ct
npx playwright install
```

### 2. Install Playwright browsers
```powershell
npx playwright install chromium firefox webkit
```

## Running Tests

### Run all tests
```powershell
npx playwright test
```

### Run specific test file
```powershell
npx playwright test tests/auth.spec.ts
```

### Run tests in headed mode (see browser)
```powershell
npx playwright test --headed
```

### Run tests in debug mode
```powershell
npx playwright test --debug
```

### Generate test report
```powershell
npx playwright show-report
```

## Test Configuration

The `playwright.config.ts` file contains configuration for:
- Test timeout
- Browser viewport size
- Base URL
- Screenshot/video on failure
- Parallel execution

## Test Files

- `auth.spec.ts` - Authentication flow tests
- `proposal-form.spec.ts` - Proposal creation tests
- `dashboard.spec.ts` - Dashboard interaction tests
- `admin-panel.spec.ts` - Admin functionality tests

## Best Practices

1. **Use data-testid attributes** for stable selectors
2. **Avoid flaky selectors** (don't rely on text that might change)
3. **Clean up test data** after each test
4. **Use page objects** for reusable page interactions
5. **Mock external APIs** to avoid flaky tests

## CI/CD Integration

Add to package.json scripts:
```json
{
  "scripts": {
    "test": "playwright test",
    "test:headed": "playwright test --headed",
    "test:debug": "playwright test --debug"
  }
}
```

## Troubleshooting

### Tests fail to start
- Ensure dev server is running on http://localhost:8082
- Check that all dependencies are installed
- Try `npx playwright install --with-deps`

### Tests are flaky
- Increase timeout in playwright.config.ts
- Use `page.waitForLoadState('networkidle')`
- Add explicit waits for dynamic content

### Browser not launching
- Run `npx playwright install` again
- Check system permissions
- Try running as administrator (Windows)
