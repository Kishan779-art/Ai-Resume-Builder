import type { CSSProperties, ComponentType, ReactNode } from "react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import type { ResumeFormState } from "@/lib/resume-builder";

const pageStyle: CSSProperties = {
  backgroundColor: "#ffffff",
  color: "#0f172a",
  minHeight: "1122px",
  width: "100%",
  padding: "48px 56px",
  fontFamily:
    'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  boxSizing: "border-box"
};

const headerStyle: CSSProperties = {
  borderBottom: "1px solid #e2e8f0",
  paddingBottom: "24px"
};

const titleStyle: CSSProperties = {
  fontSize: "32px",
  lineHeight: 1.1,
  fontWeight: 700,
  letterSpacing: "-0.03em",
  margin: 0
};

const metaRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "10px 20px",
  marginTop: "16px",
  fontSize: "14px",
  color: "#475569"
};

const sectionStyle: CSSProperties = {
  paddingTop: "32px"
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 16px 0",
  fontSize: "11px",
  fontWeight: 700,
  letterSpacing: "0.3em",
  textTransform: "uppercase" as const,
  color: "#64748b"
};

const paragraphStyle: CSSProperties = {
  margin: 0,
  fontSize: "15px",
  lineHeight: 1.8,
  color: "#334155"
};

const sectionGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1.1fr 0.9fr",
  gap: "40px",
  paddingTop: "32px"
};

const listStyle: CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: 0,
  display: "grid",
  gap: "8px"
};

export function ResumeDocument({ form }: { form: ResumeFormState }) {
  const visibleExperience = form.experience.filter(hasMeaningfulExperience);
  const visibleEducation = form.education.filter(hasMeaningfulEducation);
  const visibleSkills = form.skills.filter((item) => item.name.trim().length > 0);

  return (
    <div style={pageStyle}>
      <header style={headerStyle}>
        <h1 style={titleStyle}>{form.personalInfo.fullName || "Your Name"}</h1>
        <div style={metaRowStyle}>
          {renderMeta(form.personalInfo.email, Mail)}
          {renderMeta(form.personalInfo.phone, Phone)}
          {renderMeta(form.personalInfo.location, MapPin)}
          {renderMeta(form.personalInfo.website, Globe)}
        </div>
      </header>

      <DocumentSection title="Professional Summary">
        <p style={paragraphStyle}>
          {form.summary || "A concise professional summary will appear here as you type."}
        </p>
      </DocumentSection>

      <DocumentSection title="Experience">
        <div style={{ display: "grid", gap: "20px" }}>
          {visibleExperience.length > 0 ? (
            visibleExperience.map((item, index) => (
              <div key={`${item.company}-${index}`} style={{ display: "grid", gap: "8px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    alignItems: "flex-start"
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 600 }}>
                      {item.role || "Role"}
                      {item.company ? ` | ${item.company}` : ""}
                    </h3>
                    <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#64748b" }}>
                      {item.location}
                    </p>
                  </div>
                  <p style={{ margin: 0, fontSize: "14px", color: "#64748b", whiteSpace: "nowrap" }}>
                    {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                  </p>
                </div>
                <ul style={listStyle}>
                  {item.bullets.filter(Boolean).map((bullet, bulletIndex) => (
                    <li key={bulletIndex} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          marginTop: "9px",
                          borderRadius: "9999px",
                          backgroundColor: "#0ea5e9",
                          flex: "0 0 auto"
                        }}
                      />
                      <span style={{ ...paragraphStyle, fontSize: "14px", lineHeight: 1.7 }}>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <EmptyState text="Your experience entries will appear here." />
          )}
        </div>
      </DocumentSection>

      <div style={sectionGridStyle}>
        <DocumentSection title="Education">
          <div style={{ display: "grid", gap: "16px" }}>
            {visibleEducation.length > 0 ? (
              visibleEducation.map((item, index) => (
                <div key={`${item.school}-${index}`} style={{ display: "grid", gap: "6px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      alignItems: "flex-start"
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 600 }}>
                        {item.degree || "Degree"}
                        {item.school ? ` | ${item.school}` : ""}
                      </h3>
                      <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#64748b" }}>
                        {item.location}
                      </p>
                    </div>
                    <p style={{ margin: 0, fontSize: "14px", color: "#64748b", whiteSpace: "nowrap" }}>
                      {[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                    </p>
                  </div>
                  {item.highlights.filter(Boolean).map((highlight, highlightIndex) => (
                    <p key={highlightIndex} style={{ ...paragraphStyle, fontSize: "14px", lineHeight: 1.7 }}>
                      {highlight}
                    </p>
                  ))}
                </div>
              ))
            ) : (
              <EmptyState text="Education details will appear here." />
            )}
          </div>
        </DocumentSection>

        <DocumentSection title="Skills">
          {visibleSkills.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {visibleSkills.map((item, index) => (
                <span
                  key={`${item.name}-${index}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    border: "1px solid #e2e8f0",
                    backgroundColor: "#f8fafc",
                    borderRadius: "9999px",
                    padding: "8px 12px",
                    fontSize: "13px",
                    color: "#334155"
                  }}
                >
                  {item.name}
                </span>
              ))}
            </div>
          ) : (
            <EmptyState text="Skills you add will show up here." />
          )}
        </DocumentSection>
      </div>
    </div>
  );
}

function DocumentSection({
  title,
  children
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section style={sectionStyle}>
      <h2 style={sectionTitleStyle}>{title}</h2>
      {children}
    </section>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p style={{ margin: 0, fontSize: "14px", fontStyle: "italic", color: "#94a3b8" }}>{text}</p>;
}

function renderMeta(value: string, Icon: ComponentType<{ className?: string; style?: CSSProperties }>) {
  if (!value) {
    return null;
  }

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
      <Icon style={{ width: "16px", height: "16px", color: "#0284c7" }} />
      <span>{value}</span>
    </div>
  );
}

function hasMeaningfulExperience(item: ResumeFormState["experience"][number]) {
  return [item.company, item.role, item.location, ...item.bullets].some((value) => value.trim().length > 0);
}

function hasMeaningfulEducation(item: ResumeFormState["education"][number]) {
  return [item.school, item.degree, item.location, ...item.highlights].some((value) => value.trim().length > 0);
}
