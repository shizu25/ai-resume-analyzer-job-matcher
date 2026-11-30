import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertCircle,
  FileText,
  Lightbulb,
  Check,
  RefreshCw,
  Eye,
  Briefcase,
  MapPin,
  User,
  GraduationCap,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { simulatorService } from '../../services/simulatorService';
import { jobService } from '../../services/jobService';
import TailoredResumeViewer from '../../components/simulator/TailoredResumeViewer';

export default function ResumeEditorPage() {
  const { versionId } = useParams();
  const navigate = useNavigate();

  const [version, setVersion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Editable fields
  const [versionName, setVersionName] = useState('');
  const [content, setContent] = useState({
    candidate_name: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    summary: '',
    skills: [],
    experience: [],
    projects: [],
    education: [],
  });
  const [rawText, setRawText] = useState('');

  // Target role & alignment state
  const [suggestions, setSuggestions] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [generatingSuggestions, setGeneratingSuggestions] = useState(false);
  const [generateFeedback, setGenerateFeedback] = useState(null);
  const [newSkillInput, setNewSkillInput] = useState('');

  const handleAddSkill = (e) => {
    if (e) e.preventDefault();
    if (!newSkillInput.trim()) return;
    const items = newSkillInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const existing = Array.isArray(content.skills) ? content.skills : [];
    const added = items.filter((s) => !existing.some((ex) => ex.toLowerCase() === s.toLowerCase()));
    if (added.length > 0) {
      setContent({
        ...content,
        skills: [...existing, ...added],
      });
    }
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillIndex) => {
    const updated = (content.skills || []).filter((_, idx) => idx !== skillIndex);
    setContent({
      ...content,
      skills: updated,
    });
  };

  const handleAddProject = () => {
    const newProj = {
      title: 'New Project Title',
      technologies: '',
      description: '',
    };
    setContent({
      ...content,
      projects: [...(content.projects || []), newProj],
    });
  };

  const handleRemoveProject = (index) => {
    setContent({
      ...content,
      projects: (content.projects || []).filter((_, i) => i !== index),
    });
  };

  useEffect(() => {
    loadVersionAndJobs();
  }, [versionId]);

  const loadVersionAndJobs = async () => {
    try {
      setLoading(true);
      const [ver, jobsData] = await Promise.all([
        simulatorService.getVersion(versionId),
        jobService.listJobs(),
      ]);

      setVersion(ver);
      setVersionName(ver.versionName || '');
      setRawText(ver.rawText || '');

      try {
        const parsed = JSON.parse(ver.contentJson || '{}');
        setContent({
          candidate_name: parsed.candidate_name || '',
          email: parsed.email || '',
          phone: parsed.phone || '',
          location: parsed.location || '',
          linkedin: parsed.linkedin || '',
          github: parsed.github || '',
          summary: parsed.summary || '',
          skills: Array.isArray(parsed.skills) ? parsed.skills : [],
          experience: Array.isArray(parsed.experience) ? parsed.experience : [],
          projects: Array.isArray(parsed.projects) ? parsed.projects : [],
          education: Array.isArray(parsed.education) ? parsed.education : [],
        });
      } catch (e) {
        // Fallback
      }

      const jobsList = jobsData?.content || (Array.isArray(jobsData) ? jobsData : []);
      setJobs(jobsList);
      if (ver.targetJobId) {
        setSelectedJobId(ver.targetJobId);
      } else if (jobsList.length > 0) {
        setSelectedJobId(jobsList[0].id);
      }
    } catch (err) {
      console.error('Failed to load version:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = {
        versionName,
        contentJson: JSON.stringify(content),
        rawText,
      };
      await simulatorService.updateVersion(versionId, payload);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save version:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateSuggestions = async () => {
    if (!selectedJobId) return;
    try {
      setGeneratingSuggestions(true);
      setGenerateFeedback(null);
      const suggs = await simulatorService.generateSuggestions(versionId, selectedJobId);
      setSuggestions(suggs || []);

      if (suggs && suggs.length > 0) {
        let appliedCount = 0;
        let newContent = { ...content };
        let newRawText = rawText;

        for (const sugg of suggs) {
          const orig = sugg.originalText;
          const repl = sugg.suggestedText;
          let changed = false;

          // Check summary
          if (newContent.summary && orig && newContent.summary.includes(orig)) {
            newContent.summary = newContent.summary.replace(orig, repl);
            changed = true;
          }

          // Check experience descriptions
          if (newContent.experience && orig) {
            newContent.experience = newContent.experience.map((exp) => {
              if (exp.description && exp.description.includes(orig)) {
                changed = true;
                return { ...exp, description: exp.description.replace(orig, repl) };
              }
              return exp;
            });
          }

          // Check project descriptions
          if (newContent.projects && orig) {
            newContent.projects = newContent.projects.map((proj) => {
              if (proj.description && proj.description.includes(orig)) {
                changed = true;
                return { ...proj, description: proj.description.replace(orig, repl) };
              }
              return proj;
            });
          }

          if (orig && newRawText && newRawText.includes(orig)) {
            newRawText = newRawText.replace(orig, repl);
          }

          if (changed) {
            appliedCount++;
            try {
              await simulatorService.updateSuggestionStatus(sugg.id, 'ACCEPTED');
            } catch (e) {
              // ignore
            }
          }
        }

        setContent(newContent);
        setRawText(newRawText);
        setGenerateFeedback({
          type: 'success',
          message:
            appliedCount > 0
              ? `Successfully generated and applied ${appliedCount} role alignment revision(s) directly to your resume fields!`
              : 'Role alignment complete. Your resume already aligns strongly with the target job requirements.',
        });
      } else {
        setGenerateFeedback({
          type: 'info',
          message: 'Resume already aligns strongly with the target role.',
        });
      }
    } catch (err) {
      console.error('Failed to generate suggestions:', err);
      setGenerateFeedback({
        type: 'error',
        message: 'Failed to generate role alignment. Please try again.',
      });
    } finally {
      setGeneratingSuggestions(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="h-8 w-48 bg-slate-100 rounded-md animate-pulse" />
        <div className="h-96 bg-slate-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!version) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">Resume Version Not Found</h2>
        <p className="text-xs text-slate-500">The requested resume version could not be loaded or does not exist.</p>
        <Button onClick={() => navigate('/resume-versions')} size="sm">
          Return to Versions
        </Button>
      </div>
    );
  }

  const selectedJob = jobs.find((j) => String(j.id) === String(selectedJobId));

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/resumes')}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-100 text-indigo-800">
                Version {version.versionNumber}
              </span>
              <input
                type="text"
                value={versionName}
                onChange={(e) => setVersionName(e.target.value)}
                className="font-bold text-lg text-slate-900 border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-hidden px-1"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setShowPreview(true)}
            className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border-emerald-300 hover:bg-emerald-100"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview & Export Tailored Resume
          </Button>

          <Button
            onClick={handleSave}
            disabled={saving}
            className={`flex items-center gap-2 text-xs ${saveSuccess ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
          >
            {saveSuccess ? (
              <>
                <Check className="w-4 h-4" />
                Draft Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Draft'}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Split Layout: Editor (Left) & Role Alignment (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane: Interactive Structured Editor (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Header & Contact Coordinates */}
          <Card className="space-y-3">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              Candidate Identity & Contact Coordinates
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  value={content.candidate_name || ''}
                  onChange={(e) => setContent({ ...content, candidate_name: e.target.value })}
                  placeholder="e.g. SHRAVIYA RAMESH"
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500 font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">Email</label>
                <input
                  type="email"
                  value={content.email || ''}
                  onChange={(e) => setContent({ ...content, email: e.target.value })}
                  placeholder="shraviya@gmail.com"
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">Phone</label>
                <input
                  type="text"
                  value={content.phone || ''}
                  onChange={(e) => setContent({ ...content, phone: e.target.value })}
                  placeholder="+91 123456778"
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">Location / Address</label>
                <input
                  type="text"
                  value={content.location || ''}
                  onChange={(e) => setContent({ ...content, location: e.target.value })}
                  placeholder="Bantwal, Dakshina Kannada, 574219"
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">LinkedIn Profile</label>
                <input
                  type="text"
                  value={content.linkedin || ''}
                  onChange={(e) => setContent({ ...content, linkedin: e.target.value })}
                  placeholder="https://www.linkedin.com/in/..."
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">GitHub / Portfolio</label>
                <input
                  type="text"
                  value={content.github || ''}
                  onChange={(e) => setContent({ ...content, github: e.target.value })}
                  placeholder="https://github.com/..."
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </Card>

          {/* Summary / Objective Section */}
          <Card className="space-y-3">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              Professional Summary
            </h3>
            <textarea
              rows={4}
              value={content.summary}
              onChange={(e) => setContent({ ...content, summary: e.target.value })}
              placeholder="Enter your concise professional summary..."
              className="w-full text-xs p-3 border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:outline-hidden leading-relaxed"
            />
          </Card>

          {/* Technical Skills List */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                Technical Skills
              </h3>
              <span className="text-xs text-slate-500">
                {(content.skills || []).length} skill(s) listed
              </span>
            </div>

            {/* Add new skill inline input */}
            <form onSubmit={handleAddSkill} className="flex gap-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                placeholder="Add new skill (e.g. Python, OpenCV, Docker)..."
                className="flex-1 text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
              />
              <Button type="submit" size="sm" className="text-xs shrink-0 flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" />
                Add Skill
              </Button>
            </form>

            <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 rounded-lg border border-slate-200 min-h-[50px]">
              {(content.skills || []).length === 0 ? (
                <span className="text-xs text-slate-400 italic">No skills listed yet. Add skills above.</span>
              ) : (
                (content.skills || []).map((skill, sIdx) => (
                  <span
                    key={sIdx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-white border border-slate-200 text-slate-800 rounded-md shadow-2xs group"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(sIdx)}
                      className="text-slate-400 hover:text-rose-600 transition-colors"
                      title="Remove skill"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              Categorized automatically into Languages, Technologies & Frameworks, Tools, and Soft Skills in the tailored resume preview.
            </p>
          </Card>

          {/* Experience Section */}
          <Card className="space-y-4">
            <h3 className="font-bold text-sm text-slate-800">Work Experience & Internship</h3>
            {(content.experience || []).length === 0 ? (
              <p className="text-xs text-slate-500 italic">No experience entries recorded.</p>
            ) : (
              content.experience.map((exp, eIdx) => (
                <div key={eIdx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>{exp.position || 'Position'} • {exp.company || 'Company'}</span>
                    <span className="text-slate-500 font-normal">{exp.start_date} - {exp.end_date || 'Present'}</span>
                  </div>
                  <textarea
                    rows={3}
                    value={exp.description || ''}
                    onChange={(e) => {
                      const updated = [...content.experience];
                      updated[eIdx].description = e.target.value;
                      setContent({ ...content, experience: updated });
                    }}
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500 focus:outline-hidden leading-relaxed"
                  />
                </div>
              ))
            )}
          </Card>

          {/* Projects Section */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-800">Projects</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddProject}
                className="text-xs flex items-center gap-1 text-indigo-600 border-indigo-200"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Project
              </Button>
            </div>

            {(content.projects || []).length === 0 ? (
              <p className="text-xs text-slate-500 italic">No project entries recorded.</p>
            ) : (
              content.projects.map((proj, pIdx) => (
                <div key={pIdx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={proj.title || ''}
                      onChange={(e) => {
                        const updated = [...content.projects];
                        updated[pIdx].title = e.target.value;
                        setContent({ ...content, projects: updated });
                      }}
                      placeholder="Project Title (e.g. Face recognition system)"
                      className="font-bold text-xs text-slate-900 bg-white border border-slate-200 rounded px-2 py-1 flex-1"
                    />
                    <input
                      type="text"
                      value={proj.technologies || ''}
                      onChange={(e) => {
                        const updated = [...content.projects];
                        updated[pIdx].technologies = e.target.value;
                        setContent({ ...content, projects: updated });
                      }}
                      placeholder="Technologies (e.g. Python and OpenCV)"
                      className="text-xs text-indigo-600 bg-white border border-slate-200 rounded px-2 py-1 w-44"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveProject(pIdx)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded"
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={proj.description || ''}
                    onChange={(e) => {
                      const updated = [...content.projects];
                      updated[pIdx].description = e.target.value;
                      setContent({ ...content, projects: updated });
                    }}
                    placeholder="Project details or brief description (optional)..."
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-md focus:ring-1 focus:ring-indigo-500 focus:outline-hidden leading-relaxed"
                  />
                </div>
              ))
            )}
          </Card>

          {/* Education Section */}
          <Card className="space-y-4">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              Education
            </h3>
            {(content.education || []).length === 0 ? (
              <p className="text-xs text-slate-500 italic">No education entries recorded.</p>
            ) : (
              content.education.map((edu, edIdx) => (
                <div key={edIdx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>{edu.degree || 'Degree'}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}</span>
                    <span className="text-slate-500 font-normal">
                      {edu.start_year || ''}{edu.start_year && edu.end_year ? ' - ' : ''}{edu.end_year || 'present'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{edu.institution || ''}</p>
                  {edu.grade && <p className="text-[11px] text-slate-500">Score: {edu.grade}</p>}
                </div>
              ))
            )}
          </Card>
        </div>

        {/* Right Pane: AI Alignment & Job Context (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-4 bg-indigo-50/50 border-indigo-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                Target Role Optimization
              </h3>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Target Role Alignment
              </label>
              <div className="flex items-center gap-2 min-w-0 w-full">
                <select
                  value={selectedJobId}
                  onChange={(e) => {
                    setSelectedJobId(e.target.value);
                    setGenerateFeedback(null);
                  }}
                  className="flex-1 min-w-0 text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white focus:ring-1 focus:ring-indigo-500 truncate"
                >
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title} • {j.company}
                    </option>
                  ))}
                </select>
                <Button
                  onClick={handleGenerateSuggestions}
                  disabled={generatingSuggestions}
                  className="text-xs shrink-0 flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${generatingSuggestions ? 'animate-spin' : ''}`} />
                  {generatingSuggestions ? 'Analyzing...' : 'Generate'}
                </Button>
              </div>

              {generateFeedback && (
                <div
                  className={`p-2.5 rounded-lg text-xs flex items-start gap-2 ${
                    generateFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : generateFeedback.type === 'error'
                      ? 'bg-rose-50 text-rose-800 border border-rose-200'
                      : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                  }`}
                >
                  {generateFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  )}
                  <span>{generateFeedback.message}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Selected Job Overview on the side */}
          {selectedJob && (
            <Card className="p-4 space-y-3 border-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
                <Briefcase className="w-4 h-4 text-indigo-600" />
                Target Role Details
              </div>
              <div className="space-y-1 text-xs">
                <p className="font-bold text-slate-900">{selectedJob.title}</p>
                <p className="text-slate-600">{selectedJob.company}</p>
                {selectedJob.location && (
                  <p className="text-slate-500 flex items-center gap-1 text-[11px] pt-0.5">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {selectedJob.location} {selectedJob.workMode ? `• ${selectedJob.workMode}` : ''}
                  </p>
                )}
              </div>
              {selectedJob.requiredSkills && selectedJob.requiredSkills.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Required Skills
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {selectedJob.requiredSkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      <TailoredResumeViewer
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        versionId={version?.id}
        versionName={versionName}
        versionNumber={version?.versionNumber}
        content={content}
        rawText={rawText}
        acceptedSuggestions={suggestions}
      />
    </div>
  );
}
