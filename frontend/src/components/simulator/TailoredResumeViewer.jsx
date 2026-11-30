import React, { useState } from 'react';
import {
  Printer,
  Download,
  Copy,
  Check,
  Eye,
  Sparkles,
  FileText,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Code,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import Button from '../common/Button';
import { simulatorService } from '../../services/simulatorService';

export default function TailoredResumeViewer({
  isOpen,
  onClose,
  versionId,
  versionName,
  versionNumber,
  content = {},
  rawText = '',
  acceptedSuggestions = [],
}) {
  const [highlightChanges] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadingDocx, setDownloadingDocx] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const handleDownloadDocx = async () => {
    if (!versionId) {
      handleDownloadTxt();
      return;
    }
    try {
      setDownloadingDocx(true);
      const blob = await simulatorService.exportDocx(versionId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${(versionName || 'Tailored_Resume').replace(/\s+/g, '_')}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download Word document:', err);
    } finally {
      setDownloadingDocx(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!versionId) {
      handlePrint();
      return;
    }
    try {
      setDownloadingPdf(true);
      const blob = await simulatorService.exportPdf(versionId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${(versionName || 'Tailored_Resume').replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download PDF document:', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (!isOpen) return null;

  const {
    candidate_name = 'Candidate Name',
    email = '',
    phone = '',
    location = '',
    linkedin = '',
    github = '',
    summary = '',
    skills = [],
    experience = [],
    projects = [],
    education = [],
  } = content;

  // Contact items for centered contact line
  const contactItems = [];
  if (location) contactItems.push({ text: location, isLink: false });
  if (phone) contactItems.push({ text: phone, isLink: false });
  if (email) contactItems.push({ text: email, href: `mailto:${email}`, isLink: true });
  if (linkedin) {
    const cleanUrl = linkedin.startsWith('http') ? linkedin : `https://${linkedin}`;
    contactItems.push({ text: linkedin, href: cleanUrl, isLink: true });
  }
  if (github) {
    const cleanUrl = github.startsWith('http') ? github : `https://${github}`;
    contactItems.push({ text: github, href: cleanUrl, isLink: true });
  }

  // Fallback contact display if specific coordinates aren't set
  if (contactItems.length === 0 && (email || phone)) {
    if (phone) contactItems.push({ text: phone, isLink: false });
    if (email) contactItems.push({ text: email, href: `mailto:${email}`, isLink: true });
  }

  // Categorize skills into bulleted lines matching the resume sample
  const getCategorizedSkills = (skillsList) => {
    if (!skillsList || skillsList.length === 0) return [];

    const hasColon = skillsList.some((s) => typeof s === 'string' && s.includes(':'));
    if (hasColon) {
      return skillsList.map((s) => {
        const parts = s.split(':');
        return { label: parts[0].trim(), items: parts.slice(1).join(':').trim() };
      });
    }

    const languages = [];
    const tools = [];
    const frameworksAndDB = [];
    const others = [];

    const langKeywords = ['c', 'c++', 'java', 'python', 'javascript', 'typescript', 'html', 'css', 'go', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'sql'];
    const toolKeywords = ['visual studio code', 'vs code', 'vscode', 'git', 'github', 'docker', 'kubernetes', 'postman', 'jira', 'figma', 'linux', 'aws', 'gcp', 'azure'];
    const frameKeywords = ['react', 'vue', 'angular', 'spring', 'spring boot', 'node', 'nodejs', 'express', 'fastapi', 'django', 'postgresql', 'mysql', 'mongodb', 'redis', 'opencv', 'open cv', 'arduino'];

    skillsList.forEach((s) => {
      const lower = String(s).toLowerCase().trim();
      if (langKeywords.some((k) => lower === k || lower.startsWith(k + ' ') || lower.startsWith(k + ','))) {
        languages.push(s);
      } else if (toolKeywords.some((k) => lower === k || lower.includes(k))) {
        tools.push(s);
      } else if (frameKeywords.some((k) => lower === k || lower.includes(k))) {
        frameworksAndDB.push(s);
      } else {
        others.push(s);
      }
    });

    const result = [];
    if (languages.length > 0) {
      result.push({ label: 'Languages', items: languages.join(', ') });
    }
    if (frameworksAndDB.length > 0) {
      result.push({ label: 'Technologies & Frameworks', items: frameworksAndDB.join(', ') });
    }
    if (tools.length > 0) {
      result.push({ label: 'Tools and Technology', items: tools.join(', ') });
    }
    if (others.length > 0) {
      result.push({ label: 'Soft Skills / Core Competencies', items: others.join(', ') });
    }

    if (result.length === 0) {
      result.push({ label: 'Technical Skills', items: skillsList.join(', ') });
    }

    return result;
  };

  const categorizedSkills = getCategorizedSkills(skills);

  // Find accepted revision phrases to highlight
  const acceptedPhrases = (acceptedSuggestions || [])
    .filter((s) => s.status === 'ACCEPTED')
    .map((s) => s.suggestedText)
    .filter(Boolean);

  const renderTextWithHighlights = (text) => {
    if (!text) return '';
    if (!highlightChanges || acceptedPhrases.length === 0) return text;

    for (const phrase of acceptedPhrases) {
      if (text.includes(phrase)) {
        return (
          <span>
            {text.split(phrase).map((part, i, arr) => (
              <React.Fragment key={i}>
                {part}
                {i < arr.length - 1 && (
                  <span className="bg-emerald-100 text-emerald-900 font-medium px-1 rounded border-b border-emerald-400">
                    {phrase}
                  </span>
                )}
              </React.Fragment>
            ))}
          </span>
        );
      }
    }
    return text;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadTxt = () => {
    let txt = `=================================================================\n`;
    txt += `${(candidate_name || 'CANDIDATE').toUpperCase()}\n`;
    txt += `${contactItems.map((c) => c.text).join(' | ')}\n`;
    txt += `=================================================================\n\n`;

    if (summary) {
      txt += `OBJECTIVE\n${summary}\n\n`;
    }

    if (education && education.length > 0) {
      txt += `EDUCATION\n`;
      education.forEach((edu) => {
        txt += `${edu.degree || 'Degree'} | ${edu.institution || ''} (${edu.start_year || ''} - ${edu.end_year || 'present'})\n`;
        if (edu.grade) txt += `Score: ${edu.grade}\n`;
      });
      txt += `\n`;
    }

    if (categorizedSkills.length > 0) {
      txt += `TECHNICAL SKILLS\n`;
      categorizedSkills.forEach((cs) => {
        txt += `• ${cs.label}: ${cs.items}\n`;
      });
      txt += `\n`;
    }

    if (projects && projects.length > 0) {
      txt += `PROJECTS\n`;
      projects.forEach((proj) => {
        txt += `• ${proj.title}${proj.technologies ? ' using ' + proj.technologies : ''}.\n`;
        if (proj.description && proj.description.trim() !== proj.title.trim()) {
          txt += `  ${proj.description}\n`;
        }
      });
      txt += `\n`;
    }

    if (experience && experience.length > 0) {
      txt += `EXPERIENCE\n`;
      experience.forEach((exp) => {
        txt += `• ${exp.position || 'Position'}${exp.company ? ' | ' + exp.company : ''} (${exp.start_date || ''} - ${exp.end_date || 'Present'})\n`;
        if (exp.description) txt += `  ${exp.description}\n`;
      });
      txt += `\n`;
    }

    txt += `REFERENCES\nReferences will be provided upon request.\n`;

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(versionName || 'Tailored_Resume').replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    let full = `${candidate_name}\n${contactItems.map((c) => c.text).join(' | ')}\n\nOBJECTIVE\n${summary}\n\nTECHNICAL SKILLS\n`;
    categorizedSkills.forEach((cs) => {
      full += `• ${cs.label}: ${cs.items}\n`;
    });
    full += `\nPROJECTS\n`;
    projects.forEach((p) => {
      full += `• ${p.title}${p.technologies ? ' using ' + p.technologies : ''}.\n`;
      if (p.description && p.description.trim() !== p.title.trim()) {
        full += `  ${p.description}\n`;
      }
    });
    full += `\nEDUCATION\n`;
    education.forEach((edu) => {
      full += `${edu.degree || 'Degree'} - ${edu.institution || ''} (${edu.start_year || ''} - ${edu.end_year || 'present'})\n`;
    });
    full += `\nREFERENCES\nReferences will be provided upon request.\n`;

    navigator.clipboard.writeText(full);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex justify-center p-2 sm:p-4 md:p-6 print:p-0 print:bg-white">
      {/* Modal Container */}
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full flex flex-col max-h-[92vh] print:max-h-none print:border-none print:shadow-none animate-in fade-in zoom-in-95 duration-200">
        {/* Header Toolbar (Hidden during print) */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0 print:hidden bg-slate-50/70 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                Tailored Resume Preview
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  Version {versionNumber}: {versionName}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Formatted into the standardized structured resume layout.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="text-xs flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              loading={downloadingDocx}
              onClick={handleDownloadDocx}
              className="text-xs flex items-center gap-1 text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100 font-medium"
              title="Save tailored resume as Microsoft Word (.docx)"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              Word (.docx)
            </Button>

            <Button
              variant="outline"
              size="sm"
              loading={downloadingPdf}
              onClick={handleDownloadPdf}
              className="text-xs flex items-center gap-1 text-rose-700 bg-rose-50 border-rose-200 hover:bg-rose-100 font-medium"
              title="Download ATS-compliant PDF (.pdf) readable by resume analyzer"
            >
              <Download className="w-3.5 h-3.5 text-rose-600" />
              PDF (.pdf)
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadTxt}
              className="text-xs flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              .TXT
            </Button>

            <Button
              size="sm"
              onClick={handlePrint}
              className="text-xs flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </Button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 text-lg font-semibold ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Structured Resume Content */}
        <div className="overflow-y-auto p-6 sm:p-10 font-serif print:overflow-visible print:p-0">
          <style>{`
            @media print {
              body * { visibility: hidden !important; }
              #tailored-resume-printable, #tailored-resume-printable * { visibility: visible !important; }
              #tailored-resume-printable {
                position: fixed !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 12mm 15mm !important;
                border: none !important;
                box-shadow: none !important;
                background: white !important;
              }
            }
          `}</style>
          
          <div
            id="tailored-resume-printable"
            className="max-w-3xl mx-auto bg-white p-8 sm:p-12 border border-slate-200 shadow-xs rounded-xl print:border-none print:shadow-none print:p-0 space-y-4 font-serif text-slate-900"
          >
            {/* 1. Header: Centered Candidate Name & Contact Details */}
            <div className="text-center space-y-1 pb-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-wide uppercase text-slate-900">
                {candidate_name || 'SHRAVIYA RAMESH'}
              </h1>
              {contactItems.length > 0 && (
                <div className="text-[12px] sm:text-[13px] text-slate-700 flex flex-wrap items-center justify-center gap-1.5 leading-relaxed pt-0.5">
                  {contactItems.map((item, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && <span className="text-slate-400 font-normal">|</span>}
                      {item.isLink ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {item.text}
                        </a>
                      ) : (
                        <span>{item.text}</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>

            {/* 2. OBJECTIVE */}
            {summary && (
              <div className="space-y-1.5 pt-1">
                <div className="bg-slate-200/90 text-slate-800 font-serif italic font-semibold text-xs uppercase tracking-wider px-3.5 py-1 rounded-md w-full">
                  OBJECTIVE
                </div>
                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed px-1">
                  {renderTextWithHighlights(summary)}
                </p>
              </div>
            )}

            {/* 3. EDUCATION */}
            {education && education.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="bg-slate-200/90 text-slate-800 font-serif italic font-semibold text-xs uppercase tracking-wider px-3.5 py-1 rounded-md w-full">
                  EDUCATION
                </div>
                <div className="space-y-3 px-1 pt-0.5">
                  {education.map((edu, edIdx) => (
                    <div key={edIdx} className="text-xs sm:text-[13px] space-y-0.5">
                      <div className="flex justify-between items-baseline font-medium text-slate-900">
                        <span>
                          {edu.degree || 'Degree'}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}
                        </span>
                        <span className="text-slate-700 font-normal shrink-0 ml-4">
                          {edu.start_year || ''}{edu.start_year && edu.end_year ? ' - ' : ''}{edu.end_year || 'present'}
                        </span>
                      </div>
                      <div className="text-slate-800">
                        {edu.institution || ''}
                      </div>
                      {edu.grade && (
                        <div className="text-slate-700 text-xs">
                          Score: {edu.grade}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. TECHNICAL SKILLS */}
            {categorizedSkills.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="bg-slate-200/90 text-slate-800 font-serif italic font-semibold text-xs uppercase tracking-wider px-3.5 py-1 rounded-md w-full">
                  TECHNICAL SKILLS
                </div>
                <ul className="text-xs sm:text-[13px] text-slate-800 space-y-1 px-1 pt-0.5 list-none">
                  {categorizedSkills.map((cs, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-slate-900 font-bold">&bull;</span>
                      <span>
                        <strong className="font-semibold text-slate-900">{cs.label}:</strong>{' '}
                        <span>{cs.items}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 5. PROJECTS */}
            {projects && projects.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="bg-slate-200/90 text-slate-800 font-serif italic font-semibold text-xs uppercase tracking-wider px-3.5 py-1 rounded-md w-full">
                  PROJECTS
                </div>
                <ul className="text-xs sm:text-[13px] text-slate-800 space-y-2 px-1 pt-0.5 list-none">
                  {projects.map((proj, pIdx) => (
                    <li key={pIdx} className="leading-relaxed">
                      <div className="flex items-start gap-2">
                        <span className="text-slate-900 font-bold mt-0.5">&bull;</span>
                        <div>
                          <span className="font-semibold text-slate-900">{proj.title}</span>
                          {proj.technologies && (
                            <span className="text-slate-800"> using {proj.technologies}.</span>
                          )}
                          {proj.description && proj.description.trim() !== proj.title.trim() && (
                            <p className="text-slate-700 text-xs mt-0.5 leading-normal">
                              {renderTextWithHighlights(proj.description)}
                            </p>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 6. WORK EXPERIENCE / INTERNSHIP */}
            {experience && experience.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="bg-slate-200/90 text-slate-800 font-serif italic font-semibold text-xs uppercase tracking-wider px-3.5 py-1 rounded-md w-full">
                  INTERNSHIP
                </div>
                <div className="text-xs sm:text-[13px] text-slate-800 space-y-2.5 px-1 pt-0.5">
                  {experience.map((exp, eIdx) => (
                    <div key={eIdx} className="space-y-1">
                      <div className="flex justify-between items-baseline font-medium text-slate-900">
                        <div className="flex items-start gap-2">
                          <span className="text-slate-900 font-bold">&bull;</span>
                          <span>
                            {exp.position || 'Position'}{exp.company ? ` | ${exp.company}` : ''}
                          </span>
                        </div>
                        <span className="text-slate-700 font-normal shrink-0 ml-4">
                          {exp.start_date || ''}{exp.start_date && exp.end_date ? ' - ' : ''}{exp.end_date || 'Present'}
                        </span>
                      </div>
                      {exp.description && (
                        <p className="text-slate-700 pl-4 leading-relaxed text-xs">
                          {renderTextWithHighlights(exp.description)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. REFERENCES */}
            <div className="space-y-1.5 pt-1">
              <div className="bg-slate-200/90 text-slate-800 font-serif italic font-semibold text-xs uppercase tracking-wider px-3.5 py-1 rounded-md w-full">
                REFERENCES
              </div>
              <p className="text-xs sm:text-[13px] text-slate-800 px-1 pt-0.5">
                References will be provided upon request.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
