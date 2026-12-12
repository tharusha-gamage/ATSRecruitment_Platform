import React from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  Briefcase,
  GraduationCap,
  Sparkles,
  Award,
  FileText,
  Info,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { ScoreBadge } from '../../../components/ui/ScoreBadge';
import { useApplicationAtsScore } from '../../ats-scoring/hooks';
import type { ApplicantApplicationListItem, AtsScoreBreakdown } from '@recruitment-platform/shared';

interface ApplicationScoreBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: ApplicantApplicationListItem | null;
}

function buildDynamicRecommendations(breakdown: AtsScoreBreakdown): string[] {
  const recommendations: string[] = [];
  const missingMustHave = (breakdown.skillsMatch.details?.missingMustHave as string[] | undefined) || [];
  const missingNiceToHave =
    (breakdown.skillsMatch.details?.missingNiceToHave as string[] | undefined) || [];
  const missingSkills = breakdown.skillsMatch.missingItems || [];
  const missingCerts = breakdown.certificationMatch.missingItems || [];
  const experienceGap = Number(breakdown.experienceMatch.details?.experienceGap ?? 0);
  const educationMet = breakdown.educationMatch.details?.educationMet as boolean | undefined;

  if (missingMustHave.length > 0) {
    recommendations.push(
      `Add or highlight key required skills (${missingMustHave.slice(0, 4).join(', ')}) in your profile skills list and CV if you have relevant experience.`
    );
  } else if (missingSkills.length > 0 || missingNiceToHave.length > 0) {
    const gaps = (missingSkills.length > 0 ? missingSkills : missingNiceToHave).slice(0, 4);
    recommendations.push(
      `Consider developing or highlighting preferred vacancy skills: ${gaps.join(', ')}.`
    );
  }

  if (experienceGap < 0) {
    recommendations.push(
      `This role requests ${Math.abs(experienceGap)} additional year(s) of experience. Emphasize measurable achievements and relevant past responsibilities in your work history.`
    );
  }

  if (educationMet === false) {
    const reqEdu = breakdown.educationMatch.details?.requiredEducationLevel;
    recommendations.push(
      `Role specifies ${reqEdu || 'higher formal education'}. Highlight equivalent practical training, licenses, or certifications in your profile.`
    );
  }

  if (missingCerts.length > 0) {
    recommendations.push(
      `Add any completed credentials matching the requested certifications (${missingCerts.slice(0, 3).join(', ')}) under your Certifications section.`
    );
  }

  if (breakdown.semanticMatch.score < 60) {
    recommendations.push(
      `Tailor your CV summary and experience descriptions to mirror the key terminology and responsibilities used in this job description.`
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      'Strong alignment across the required skills, experience, and qualifications for this position.'
    );
  }

  return recommendations;
}

export const ApplicationScoreBreakdownModal: React.FC<ApplicationScoreBreakdownModalProps> = ({
  isOpen,
  onClose,
  application,
}) => {
  const {
    data: scoreDetail,
    isLoading,
    error,
  } = useApplicationAtsScore(application?.id || '', Boolean(isOpen && application?.id));

  if (!isOpen || !application) return null;

  const breakdown = scoreDetail?.breakdown;
  const effectiveScore =
    scoreDetail?.manualOverrideScore ??
    scoreDetail?.overallScore ??
    application.overallScore ??
    0;

  const matchedSkills = breakdown?.skillsMatch?.matchedItems || [];
  const missingSkills = breakdown?.skillsMatch?.missingItems || [];
  const matchedCerts = breakdown?.certificationMatch?.matchedItems || [];
  const missingCerts = breakdown?.certificationMatch?.missingItems || [];
  const topMatchingTerms =
    scoreDetail?.topMatchingTerms || breakdown?.topMatchingTerms || [];
  const totalRequiredSkills = Number(breakdown?.skillsMatch?.details?.totalRequired ?? 0);

  const recommendations = breakdown ? buildDynamicRecommendations(breakdown) : [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-2xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-surface rounded-2xl shadow-2xl border border-border-default flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-border-default bg-surface-muted flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-600" />
              <h2 className="text-base font-bold text-text-primary">
                Application ATS Match & Skill Gap Breakdown
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-100 text-brand-700">
                FR-AP-22
              </span>
            </div>
            <p className="text-xs text-text-secondary">
              Position: <strong className="text-text-primary">{application.jobTitle}</strong> at{' '}
              <strong className="text-text-primary">{application.companyName}</strong>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-text-secondary">
                Loading ATS match breakdown for {application.jobTitle}...
              </p>
            </div>
          )}

          {error && !isLoading && (
            <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger text-xs">
              Unable to load detailed ATS score breakdown for this application right now. Please try again.
            </div>
          )}

          {!isLoading && !error && breakdown && (
            <>
              {/* Manual Override Notice if recruiter adjusted score */}
              {scoreDetail?.manualOverrideScore !== null &&
                scoreDetail?.manualOverrideScore !== undefined && (
                  <div className="p-3.5 rounded-xl bg-warning/10 border border-warning/30 text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-warning">
                      <span>Score Calibrated by Hiring Team</span>
                      <span>Adjusted Score: {scoreDetail.manualOverrideScore}%</span>
                    </div>
                    {scoreDetail.overrideReason && (
                      <p className="text-text-primary">
                        <span className="font-medium text-text-secondary">Note:</span>{' '}
                        {scoreDetail.overrideReason}
                      </p>
                    )}
                    <p className="text-[11px] text-text-muted">
                      Automated ATS Score: {scoreDetail.overallScore}%
                    </p>
                  </div>
                )}

              {/* Top Score Banner */}
              <div className="p-5 rounded-2xl bg-surface-muted border border-border-default flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                    Overall Resume & Profile Match
                  </span>
                  <p className="text-2xl font-extrabold text-brand-900">
                    {effectiveScore}% ATS Match
                  </p>
                  <p className="text-xs text-text-secondary">
                    Calculated against the requisition&apos;s published job description & required skills.
                  </p>
                </div>
                <ScoreBadge score={effectiveScore} size="lg" showLabel />
              </div>

              {/* Sub-scores Grid */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                  Component Scoring Analysis
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl border border-border-default bg-surface space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-text-secondary flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                        Skills Match
                      </span>
                      <span className="font-bold text-brand-900">{breakdown.skillsMatch.score}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-border-default rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full"
                        style={{ width: `${breakdown.skillsMatch.score}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-text-muted">
                      Weight: {breakdown.skillsMatch.weight}%
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border-default bg-surface space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-text-secondary flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-brand-600" />
                        Experience Match
                      </span>
                      <span className="font-bold text-brand-900">
                        {breakdown.experienceMatch.score}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-border-default rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full"
                        style={{ width: `${breakdown.experienceMatch.score}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-text-muted">
                      Weight: {breakdown.experienceMatch.weight}%
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border-default bg-surface space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-text-secondary flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-brand-600" />
                        Education Match
                      </span>
                      <span className="font-bold text-brand-900">
                        {breakdown.educationMatch.score}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-border-default rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full"
                        style={{ width: `${breakdown.educationMatch.score}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-text-muted">
                      Weight: {breakdown.educationMatch.weight}%
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border-default bg-surface space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-text-secondary flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-brand-600" />
                        Keyword & Text Match
                      </span>
                      <span className="font-bold text-brand-900">
                        {breakdown.semanticMatch.score}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-border-default rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full"
                        style={{ width: `${breakdown.semanticMatch.score}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-text-muted">
                      TF-IDF Weight: {breakdown.semanticMatch.weight}%
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border-default bg-surface space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-text-secondary flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-brand-600" />
                        Certifications
                      </span>
                      <span className="font-bold text-brand-900">
                        {breakdown.certificationMatch.score}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-border-default rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full"
                        style={{ width: `${breakdown.certificationMatch.score}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-text-muted">
                      Weight: {breakdown.certificationMatch.weight}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Skill Gap Analysis */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                  Target Job Skill Breakdown
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Matched skills */}
                  <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Matched Competencies</span>
                    </div>
                    <p className="text-[11px] text-emerald-800">
                      Skills & credentials identified in both your profile and the vacancy requirements:
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {matchedSkills.length > 0 || matchedCerts.length > 0 ? (
                        <>
                          {matchedSkills.map((skill) => (
                            <span
                              key={skill}
                              className="text-xs font-medium px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-emerald-800"
                            >
                              {skill}
                            </span>
                          ))}
                          {matchedCerts.map((cert) => (
                            <span
                              key={`cert-${cert}`}
                              className="text-xs font-medium px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-emerald-800"
                            >
                              {cert}
                            </span>
                          ))}
                        </>
                      ) : (
                        <span className="text-xs text-emerald-800/80 italic">
                          {totalRequiredSkills === 0
                            ? 'No specific required skills tagged on this job posting.'
                            : 'No required skills from this posting matched your structured skills yet.'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Potential skill gaps */}
                  <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      <span>Identified Skill Gaps</span>
                    </div>
                    <p className="text-[11px] text-amber-800">
                      Required qualifications for this vacancy not detected in your profile:
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {missingSkills.length > 0 || missingCerts.length > 0 ? (
                        <>
                          {missingSkills.map((skill) => (
                            <span
                              key={skill}
                              className="text-xs font-medium px-2 py-0.5 rounded-md bg-white border border-amber-300 text-amber-800"
                            >
                              {skill}
                            </span>
                          ))}
                          {missingCerts.map((cert) => (
                            <span
                              key={`missing-cert-${cert}`}
                              className="text-xs font-medium px-2 py-0.5 rounded-md bg-white border border-amber-300 text-amber-800"
                            >
                              {cert}
                            </span>
                          ))}
                        </>
                      ) : (
                        <span className="text-xs text-amber-800/80 italic">
                          {totalRequiredSkills === 0
                            ? 'No missing required skills flagged for this vacancy.'
                            : 'All required skills for this vacancy are present in your profile.'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Top Matching Keywords from Job Description */}
              {topMatchingTerms.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                    Top Overlapping Terms (CV & Job Description)
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {topMatchingTerms.map((term) => (
                      <span
                        key={term}
                        className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-brand-100/60 text-brand-900 border border-brand-200"
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actionable recommendations */}
              <div className="p-4 rounded-xl bg-surface-muted border border-border-default space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
                  <Info className="w-4 h-4 text-brand-600 shrink-0" />
                  <span>How to Improve Your Match</span>
                </div>
                <ul className="text-xs text-text-secondary space-y-1 list-disc list-inside">
                  {recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border-default bg-surface-muted flex items-center justify-between">
          <span className="text-[11px] text-text-secondary">
            Scoring algorithm evaluates semantic TF-IDF, experience match, and taxonomy skills
          </span>
          <Button variant="primary" size="sm" onClick={onClose}>
            Got It
          </Button>
        </div>
      </div>
    </div>
  );
};
