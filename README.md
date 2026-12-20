# AKIT Portal & Receipt Generator

Unified offline-ready management application for **Azad Kashmir School of Information Technology / Azad Kashmir Institute of Information Technology**, combining three modules inside one dark-theme desktop & web app:

1. **Student Management & Fee Portal** — Dashboard, Student Admissions, Directory, 12-Month Fee Ledger (strict to admission date), Defaulters & WhatsApp Reminders, Dual-Copy Fee Receipt printing, Admission Form printing, Revenue Reports, and JSON/CSV Backup.
2. **Diploma & Exam Records** — Track Exams Pending & Diplomas Received, Search/Filter, Add/Edit/Delete, Auto Extract from text/files, Verification Slip printing, and CSV/JSON Backup.
3. **Auto Receipt Generator** — Sequential payment receipts formatted 3 per A4 portrait page with dashed scissor cutting lines and `localStorage` batch memory.

## Build Windows `.exe` via GitHub Actions

1. Push this project to a GitHub repository.
2. Open the repository on GitHub and click the **Actions** tab.
3. Select **Build Windows EXE** (it runs automatically on push to `main`/`master`, or click **Run workflow**).
4. Once finished, download the **`AKIT-Portal-Windows-EXE`** artifact containing both the **Setup Installer `.exe`** and the **Portable `.exe`**.

## Local Development

```bash
npm install
npm run dev
npm run build
```
