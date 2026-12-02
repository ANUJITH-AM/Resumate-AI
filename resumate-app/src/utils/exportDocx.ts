import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { ResumeData, CoverLetterData } from '../types';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function downloadResumeDocx(resume: ResumeData) {
  const { personal, career, education, experience, projects, skills, additional } = resume;
  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: personal?.fullName || 'Your Name', bold: true, size: 36 }),
      ],
    })
  );

  const contactParts = [
    personal?.email,
    personal?.phone,
    personal?.address,
    personal?.linkedin,
    personal?.portfolio,
  ].filter(Boolean);

  if (contactParts.length) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: contactParts.join('  |  '), size: 20, color: '555555' })],
      })
    );
  }

  const summary = career?.professionalSummary || career?.careerObjective;
  if (summary) {
    children.push(new Paragraph({ text: 'PROFESSIONAL SUMMARY', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
    children.push(new Paragraph({ text: summary, spacing: { after: 160 } }));
  }

  if (experience?.length) {
    children.push(new Paragraph({ text: 'WORK EXPERIENCE', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
    experience.forEach((exp) => {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({ text: `${exp.position} — ${exp.company}`, bold: true }),
            new TextRun({ text: exp.duration ? `  (${exp.duration})` : '', italics: true, color: '666666' }),
          ],
        })
      );
      const lines = `${exp.responsibilities || ''}\n${exp.achievements || ''}`
        .split('\n')
        .map((l) => l.trim().replace(/^[•\-*]\s*/, ''))
        .filter(Boolean);
      lines.forEach((line) => {
        children.push(new Paragraph({ text: line, bullet: { level: 0 } }));
      });
    });
  }

  if (projects?.length) {
    children.push(new Paragraph({ text: 'PROJECTS', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
    projects.forEach((p) => {
      children.push(
        new Paragraph({
          spacing: { before: 60 },
          children: [
            new TextRun({ text: p.title, bold: true }),
            new TextRun({ text: p.technologies ? ` (${p.technologies})` : '', color: '555555' }),
          ],
        })
      );
      if (p.description) children.push(new Paragraph({ text: p.description }));
      if (p.achievements) children.push(new Paragraph({ text: `Impact: ${p.achievements}` }));
    });
  }

  if (education?.length) {
    children.push(new Paragraph({ text: 'EDUCATION', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
    education.forEach((ed) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${ed.degree}${ed.department ? ` in ${ed.department}` : ''}`, bold: true }),
            new TextRun({ text: ` — ${ed.institution}${ed.graduationYear ? ` (${ed.graduationYear})` : ''}${ed.cgpa ? ` | ${ed.cgpa}` : ''}` }),
          ],
        })
      );
    });
  }

  const techSkills = [...(skills?.technical || []), ...(skills?.frameworks || [])];
  if (techSkills.length || skills?.tools?.length || skills?.programmingLanguages?.length || additional?.languages?.length) {
    children.push(new Paragraph({ text: 'SKILLS', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
    if (techSkills.length) children.push(new Paragraph({ children: [new TextRun({ text: 'Technical Skills: ', bold: true }), new TextRun({ text: techSkills.join(', ') })] }));
    if (skills?.tools?.length) children.push(new Paragraph({ children: [new TextRun({ text: 'Tools: ', bold: true }), new TextRun({ text: skills.tools.join(', ') })] }));
    if (skills?.programmingLanguages?.length) children.push(new Paragraph({ children: [new TextRun({ text: 'Programming Languages: ', bold: true }), new TextRun({ text: skills.programmingLanguages.join(', ') })] }));
    if (additional?.languages?.length) children.push(new Paragraph({ children: [new TextRun({ text: 'Languages Known: ', bold: true }), new TextRun({ text: additional.languages.join(', ') })] }));
  }

  if (additional?.awards?.length || additional?.certifications?.length || additional?.codingPlatforms) {
    children.push(new Paragraph({ text: 'ACHIEVEMENTS', heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 } }));
    if (additional?.awards?.length) children.push(new Paragraph({ children: [new TextRun({ text: 'Awards & Recognitions: ', bold: true }), new TextRun({ text: additional.awards.join(', ') })] }));
    if (additional?.certifications?.length) children.push(new Paragraph({ children: [new TextRun({ text: 'Certifications: ', bold: true }), new TextRun({ text: additional.certifications.join(', ') })] }));
    if (additional?.codingPlatforms) children.push(new Paragraph({ children: [new TextRun({ text: 'Coding Achievements: ', bold: true }), new TextRun({ text: additional.codingPlatforms })] }));
  }

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  const safeName = (resume.title || personal?.fullName || 'Resume').replace(/\s+/g, '_');
  triggerDownload(blob, `${safeName}.docx`);
}

export async function downloadCoverLetterDocx(cl: CoverLetterData, candidateName = '') {
  const paragraphs = (cl.content || '').split('\n\n').filter((p) => p.trim());
  const children: Paragraph[] = [];

  if (candidateName) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: candidateName, bold: true, size: 30 })],
        spacing: { after: 60 },
      })
    );
  }

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Re: ${cl.jobTitle || 'Application'} — ${cl.companyName || 'Company'}`,
          italics: true,
          color: '555555',
        }),
      ],
      spacing: { after: 240 },
    })
  );

  paragraphs.forEach((p) => {
    children.push(new Paragraph({ text: p.trim(), spacing: { after: 180 } }));
  });

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  const safeName = `${cl.companyName || 'Cover_Letter'}_${cl.jobTitle || ''}`.trim().replace(/\s+/g, '_');
  triggerDownload(blob, `${safeName}.docx`);
}
