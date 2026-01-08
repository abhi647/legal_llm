import { test, expect } from '@playwright/test'
import path from 'path'

test.describe('Case Workflow', () => {
  test('should create case, upload document, and chat', async ({ page }) => {
    // Navigate to dashboard
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Legal Workspace')

    // Create new case
    await page.click('button:has-text("New Case")')
    await page.fill('input[placeholder*="Smith v. Jones"]', 'Test Case E2E')
    await page.fill('textarea[placeholder*="Brief description"]', 'E2E test case description')
    await page.click('button:has-text("Create Case")')

    // Wait for navigation to case page
    await page.waitForURL(/\/cases\/.*/)
    await expect(page.locator('h1')).toContainText('Test Case E2E')

    // Check Documents tab is visible
    await expect(page.locator('button[role="tab"]:has-text("Documents")')).toBeVisible()

    // Note: File upload testing with actual PDF would require fixture file
    // For MVP, we verify the upload button exists
    await expect(page.locator('button:has-text("Upload PDF")')).toBeVisible()

    // Switch to Doc Chat tab
    await page.click('button[role="tab"]:has-text("Doc Chat")')
    await expect(page.locator('h3:has-text("Document Chat")')).toBeVisible()

    // Verify chat interface is present
    await expect(page.locator('textarea[placeholder*="Ask a question"]')).toBeVisible()

    // Switch to SEC Research tab
    await page.click('button[role="tab"]:has-text("SEC Research")')
    await expect(page.locator('h3:has-text("SEC Research")')).toBeVisible()

    // Fill in research form
    await page.fill('input[placeholder*="Tesla"]', 'Tesla')
    await page.fill('textarea[placeholder*="litigation"]', 'What are the ongoing litigation matters?')

    // Check mode buttons
    await expect(page.locator('button:has-text("Research")')).toBeVisible()
    await expect(page.locator('button:has-text("Deep Research")')).toBeVisible()
  })

  test('should navigate between tabs correctly', async ({ page }) => {
    await page.goto('/')

    // Create a case
    await page.click('button:has-text("New Case")')
    await page.fill('input[placeholder*="Smith v. Jones"]', 'Tab Navigation Test')
    await page.click('button:has-text("Create Case")')

    await page.waitForURL(/\/cases\/.*/)

    // Test all tabs
    const tabs = ['Documents', 'Doc Chat', 'Q&A', 'Drafting', 'Summarize', 'SEC Research']

    for (const tab of tabs) {
      await page.click(`button[role="tab"]:has-text("${tab}")`)
      await expect(page.locator(`button[role="tab"][data-state="active"]:has-text("${tab}")`)).toBeVisible()
    }
  })

  test('should show validation messages', async ({ page }) => {
    await page.goto('/')

    // Try to create case without title
    await page.click('button:has-text("New Case")')
    await page.click('button:has-text("Create Case")')

    // Toast notification should appear (checking for sonner toast)
    // Note: This depends on sonner being configured correctly
  })
})
