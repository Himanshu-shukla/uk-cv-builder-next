# UK CV Builder - Next.js Resume Tool

A complete FlowCV-style resume builder MVP built with Next.js App Router, TypeScript and Tailwind CSS.

## Included features

- Template gallery with Classic, Atlantic, Mercury, Minimal, ATS Plain and Portfolio templates
- Resume content editor with personal details, summary, skills, experience, projects, education and extra sections
- Live resume preview on the right side
- Browser PDF export through print / Save as PDF
- Customisation panel for template, font, font size, colour, spacing, page format, date format, heading style, photo and section order
- UK CV checklist
- ATS resume health score
- Job-description keyword matching
- Missing keyword suggestions
- Rule-based AI-style summary and bullet improvement
- Cover letter generator
- LinkedIn headline/about generator
- Recruiter message and follow-up email generator
- Interview question generator
- Job tracker with status, follow-up date and match score
- Local autosave using localStorage
- JSON export/import
- TXT resume import with basic field extraction
- Share-link generation using encoded resume data

## Run locally

```bash
npm install
npm run dev
```

Open:

```bash
http://localhost:3000
```

## PDF download

Click **Download PDF** and choose **Save as PDF** in the browser print dialog. The print CSS hides the app UI and prints only the resume page.

## Production upgrades

For a commercial SaaS product, add:

- Authentication: NextAuth, Clerk, Supabase Auth or custom auth
- Database: PostgreSQL/Supabase/Prisma
- Server-side PDF rendering: Playwright or Puppeteer
- PDF/DOCX resume parsing: backend parser service
- Real AI: secure API route that calls an LLM provider
- Payments: Stripe/Razorpay
- Resume sharing pages stored in the database rather than encoded URL state
- Team/B2B dashboard for institutes and placement teams
