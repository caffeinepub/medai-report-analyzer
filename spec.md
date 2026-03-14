# MedAI Report Analyzer

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Landing page with Doctor / Patient role selection (no auth required, role stored in session)
- Doctor Dashboard: upload report (PDF/image), OCR extraction, AI analysis, parameter table, Chart.js visualizations, report comparison
- Patient Dashboard: upload report, AI analysis, health score, language selection (English/Hindi/Kannada/Telugu) with translation, AI Doctor explanation chat, diet plan, reminders, comparison charts
- AI Reminder System: auto-generated reminders (medicine, diet, next test, doctor consultation)
- Motoko backend storing reports, extracted text, analysis results, diet plans, health scores, reminders, historical data per session
- HTTP outcalls to OpenAI API for medical analysis and AI doctor explanation
- HTTP outcalls to Google Translate API for multi-language support
- Blob storage for uploaded report files (PDF/PNG/JPG)
- Tesseract.js (client-side) for OCR extraction from images; PDF text extraction via pdf.js
- Structured JSON analysis response with healthScore, parameters array, dietPlan, reminders
- Chart.js: health score gauge, parameter bar chart, comparison line chart, abnormal indicators
- Glassmorphism UI, gradient buttons, medical color palette, responsive dashboard layout

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Select components: blob-storage, http-outcalls, authorization
2. Generate Motoko backend with:
   - Report storage (upload metadata, extracted text, analysis JSON)
   - Analysis result CRUD
   - Reminder storage and retrieval
   - HTTP outcall to OpenAI for analysis and explanation
   - HTTP outcall to Google Translate
   - Health score storage and history
3. Frontend (React + TypeScript + Tailwind):
   - Landing page with role selection cards
   - Doctor dashboard with upload, analysis, tables, charts, comparison
   - Patient dashboard with upload, analysis, health score, language picker, AI doctor chat, diet plan, reminders, comparison
   - Shared: Tesseract.js OCR hook, pdf.js text extraction, Chart.js components
   - Glassmorphism card components, gradient UI, animations
