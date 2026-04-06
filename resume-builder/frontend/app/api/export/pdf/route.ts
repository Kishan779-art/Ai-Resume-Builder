import { NextResponse } from "next/server";
import puppeteer from "puppeteer";
import type { ResumeFormState } from "@/lib/resume-builder";

export const runtime = "nodejs";

type ExportPayload = {
  form: ResumeFormState;
  fileName?: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as ExportPayload;

  if (!body?.form) {
    return NextResponse.json({ detail: "Resume data is required." }, { status: 400 });
  }

  const html = renderDocument(body.form);
  const browser = await puppeteer.launch({
    headless: true
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "0",
        right: "0",
        bottom: "0",
        left: "0"
      },
      preferCSSPageSize: true
    });

    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${sanitizeFileName(body.fileName || body.form.title || "resume")}.pdf"`
      }
    });
  } finally {
    await browser.close();
  }
}

function renderDocument(form: ResumeFormState) {
  const visibleExperience = form.experience.filter(hasMeaningfulExperience);
  const visibleEducation = form.education.filter(hasMeaningfulEducation);
  const visibleSkills = form.skills.filter((item) => item.name.trim().length > 0);

  return `<!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <style>
        @page { size: A4; margin: 0; }
        html, body {
          margin: 0;
          padding: 0;
          background: #ffffff;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        body {
          width: 794px;
          background-color: #ffffff;
          color: #0f172a;
          min-height: 1122px;
          padding: 48px 56px;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          box-sizing: border-box;
        }
        *, *::before, *::after {
          box-sizing: inherit;
        }
        .header {
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 24px;
        }
        .title {
          font-size: 32px;
          line-height: 1.1;
          font-weight: 700;
          letter-spacing: -0.03em;
          margin: 0;
        }
        .meta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 20px;
          margin-top: 16px;
          font-size: 14px;
          color: #475569;
        }
        .meta-item {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .meta-dot {
          width: 16px;
          height: 16px;
          border-radius: 9999px;
          background: #e0f2fe;
          display: inline-block;
          position: relative;
          flex: 0 0 auto;
        }
        .meta-dot::after {
          content: "";
          position: absolute;
          inset: 4px;
          border-radius: 9999px;
          background: #0284c7;
        }
        .section {
          padding-top: 32px;
        }
        .section-title {
          margin: 0 0 16px 0;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.3em;
          text-transform: uppercase;
          color: #64748b;
        }
        .paragraph {
          margin: 0;
          font-size: 15px;
          line-height: 1.8;
          color: #334155;
        }
        .experience-list,
        .education-list {
          display: grid;
          gap: 20px;
        }
        .experience-entry,
        .education-entry {
          display: grid;
          gap: 8px;
        }
        .entry-head {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: flex-start;
        }
        .entry-title {
          margin: 0;
          font-size: 17px;
          font-weight: 600;
        }
        .entry-subtitle,
        .entry-date {
          margin: 4px 0 0;
          font-size: 14px;
          color: #64748b;
        }
        .entry-date {
          margin: 0;
          white-space: nowrap;
        }
        .bullets {
          list-style: none;
          padding: 0;
          margin: 0;
          display: grid;
          gap: 8px;
        }
        .bullet {
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }
        .bullet-dot {
          width: 6px;
          height: 6px;
          margin-top: 9px;
          border-radius: 9999px;
          background-color: #0ea5e9;
          flex: 0 0 auto;
        }
        .grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 40px;
          padding-top: 32px;
        }
        .skills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .skill {
          display: inline-flex;
          align-items: center;
          border: 1px solid #e2e8f0;
          background-color: #f8fafc;
          border-radius: 9999px;
          padding: 8px 12px;
          font-size: 13px;
          color: #334155;
        }
        .empty {
          margin: 0;
          font-size: 14px;
          font-style: italic;
          color: #94a3b8;
        }
      </style>
    </head>
    <body>
      <header class="header">
        <h1 class="title">${escapeHtml(form.personalInfo.fullName || "Your Name")}</h1>
        <div class="meta-row">
          ${renderMeta(form.personalInfo.email)}
          ${renderMeta(form.personalInfo.phone)}
          ${renderMeta(form.personalInfo.location)}
          ${renderMeta(form.personalInfo.website)}
        </div>
      </header>

      <section class="section">
        <h2 class="section-title">Professional Summary</h2>
        <p class="paragraph">${escapeHtml(form.summary || "A concise professional summary will appear here as you type.")}</p>
      </section>

      <section class="section">
        <h2 class="section-title">Experience</h2>
        <div class="experience-list">
          ${
            visibleExperience.length > 0
              ? visibleExperience
                  .map(
                    (item) => `
                    <div class="experience-entry">
                      <div class="entry-head">
                        <div>
                          <h3 class="entry-title">${escapeHtml(item.role || "Role")}${item.company ? ` | ${escapeHtml(item.company)}` : ""}</h3>
                          <p class="entry-subtitle">${escapeHtml(item.location)}</p>
                        </div>
                        <p class="entry-date">${escapeHtml([item.startDate, item.endDate].filter(Boolean).join(" - "))}</p>
                      </div>
                      <ul class="bullets">
                        ${item.bullets
                          .filter((bullet) => bullet.trim().length > 0)
                          .map(
                            (bullet) => `
                              <li class="bullet">
                                <span class="bullet-dot"></span>
                                <span class="paragraph" style="font-size:14px;line-height:1.7;">${escapeHtml(bullet)}</span>
                              </li>
                            `
                          )
                          .join("")}
                      </ul>
                    </div>
                  `
                  )
                  .join("")
              : '<p class="empty">Your experience entries will appear here.</p>'
          }
        </div>
      </section>

      <div class="grid">
        <section class="section" style="padding-top:0;">
          <h2 class="section-title">Education</h2>
          <div class="education-list">
            ${
              visibleEducation.length > 0
                ? visibleEducation
                    .map(
                      (item) => `
                      <div class="education-entry">
                        <div class="entry-head">
                          <div>
                            <h3 class="entry-title">${escapeHtml(item.degree || "Degree")}${item.school ? ` | ${escapeHtml(item.school)}` : ""}</h3>
                            <p class="entry-subtitle">${escapeHtml(item.location)}</p>
                          </div>
                          <p class="entry-date">${escapeHtml([item.startDate, item.endDate].filter(Boolean).join(" - "))}</p>
                        </div>
                        ${item.highlights
                          .filter((highlight) => highlight.trim().length > 0)
                          .map(
                            (highlight) =>
                              `<p class="paragraph" style="font-size:14px;line-height:1.7;">${escapeHtml(highlight)}</p>`
                          )
                          .join("")}
                      </div>
                    `
                    )
                    .join("")
                : '<p class="empty">Education details will appear here.</p>'
            }
          </div>
        </section>

        <section class="section" style="padding-top:0;">
          <h2 class="section-title">Skills</h2>
          ${
            visibleSkills.length > 0
              ? `
                <div class="skills">
                  ${visibleSkills
                    .map((item) => `<span class="skill">${escapeHtml(item.name)}</span>`)
                    .join("")}
                </div>
              `
              : '<p class="empty">Skills you add will show up here.</p>'
          }
        </section>
      </div>
    </body>
  </html>`;
}

function renderMeta(value: string) {
  if (!value) {
    return "";
  }

  return `<div class="meta-item"><span class="meta-dot"></span><span>${escapeHtml(value)}</span></div>`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function hasMeaningfulExperience(item: ResumeFormState["experience"][number]) {
  return [item.company, item.role, item.location, ...item.bullets].some((value) => value.trim().length > 0);
}

function hasMeaningfulEducation(item: ResumeFormState["education"][number]) {
  return [item.school, item.degree, item.location, ...item.highlights].some((value) => value.trim().length > 0);
}

function sanitizeFileName(value: string) {
  const trimmed = value.trim() || "resume";
  return trimmed.replace(/[<>:"/\\|?*\x00-\x1F]/g, "").replace(/\s+/g, "-").toLowerCase();
}
