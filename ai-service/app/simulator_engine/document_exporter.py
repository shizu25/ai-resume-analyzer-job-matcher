import io
import docx
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
import pymupdf as fitz


def categorize_skills_list(skills: list) -> list:
    """Categorizes a list of skills into clean bullet-point categories."""
    if not skills:
        return []

    has_colon = any(isinstance(s, str) and ":" in s for s in skills)
    if has_colon:
        res = []
        for s in skills:
            if ":" in str(s):
                parts = str(s).split(":", 1)
                res.append((parts[0].strip(), parts[1].strip()))
            else:
                res.append(("Skill", str(s).strip()))
        return res

    languages = []
    tools = []
    frameworks = []
    others = []

    lang_keys = {'c', 'c++', 'java', 'python', 'javascript', 'typescript', 'html', 'css', 'go', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'sql'}
    tool_keys = {'visual studio code', 'vs code', 'vscode', 'git', 'github', 'docker', 'kubernetes', 'postman', 'jira', 'figma', 'linux', 'aws', 'gcp', 'azure'}
    frame_keys = {'react', 'vue', 'angular', 'spring', 'spring boot', 'node', 'nodejs', 'express', 'fastapi', 'django', 'postgresql', 'mysql', 'mongodb', 'redis', 'opencv', 'open cv', 'arduino'}

    for s in skills:
        lower = str(s).lower().strip()
        if any(lower == k or lower.startswith(k + " ") or lower.startswith(k + ",") for k in lang_keys):
            languages.append(str(s))
        elif any(k in lower for k in tool_keys):
            tools.append(str(s))
        elif any(k in lower for k in frame_keys):
            frameworks.append(str(s))
        else:
            others.append(str(s))

    res = []
    if languages:
        res.append(("Languages", ", ".join(languages)))
    if frameworks:
        res.append(("Technologies & Frameworks", ", ".join(frameworks)))
    if tools:
        res.append(("Tools and Technology", ", ".join(tools)))
    if others:
        res.append(("Soft Skills", ", ".join(others)))
    if not res:
        res.append(("Technical Skills", ", ".join(str(s) for s in skills)))
    return res


def generate_resume_docx(data: dict) -> bytes:
    """
    Generates a cleanly formatted, ATS-compliant Microsoft Word (.docx) document
    matching the structured grey-banner resume format.
    """
    doc = docx.Document()
    
    # Set standard 0.75 in margins
    for section in doc.sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    candidate_name = data.get("candidate_name") or "Candidate Name"
    email = data.get("email") or ""
    phone = data.get("phone") or ""
    location = data.get("location") or ""
    linkedin = data.get("linkedin") or ""
    github = data.get("github") or ""

    # 1. Header: Candidate Name (Centered, Bold, Uppercase)
    p_name = doc.add_paragraph()
    p_name.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_name.paragraph_format.space_before = Pt(0)
    p_name.paragraph_format.space_after = Pt(3)
    run_name = p_name.add_run(candidate_name.upper())
    run_name.bold = True
    run_name.font.size = Pt(20)
    run_name.font.name = "Georgia"
    run_name.font.color.rgb = RGBColor(30, 41, 59)

    # 2. Contact Info (Centered with | separators)
    contacts = [c.strip() for c in [location, phone, email, linkedin, github] if c and c.strip()]
    if not contacts and (email or phone):
        contacts = [c.strip() for c in [email, phone] if c and c.strip()]

    if contacts:
        p_contact = doc.add_paragraph()
        p_contact.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_contact.paragraph_format.space_after = Pt(12)
        run_contact = p_contact.add_run(" | ".join(contacts))
        run_contact.font.size = Pt(9.5)
        run_contact.font.name = "Georgia"
        run_contact.font.color.rgb = RGBColor(71, 85, 105)

    def add_section_banner(title: str):
        """Adds a grey-shaded pill heading paragraph."""
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        
        # Apply grey background shading (#E2E8F0)
        pPr = p._p.get_or_add_pPr()
        shading = parse_xml(r'<w:shd {} w:fill="E2E8F0"/>'.format(nsdecls('w')))
        pPr.append(shading)

        run = p.add_run(f" {title.upper()} ")
        run.bold = True
        run.italic = True
        run.font.size = Pt(11)
        run.font.name = "Georgia"
        run.font.color.rgb = RGBColor(30, 41, 59)

    # 3. OBJECTIVE
    summary = data.get("summary")
    if summary and summary.strip():
        add_section_banner("OBJECTIVE")
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(6)
        r = p.add_run(summary.strip())
        r.font.size = Pt(10)
        r.font.name = "Georgia"

    # 4. EDUCATION
    education = data.get("education") or []
    if education:
        add_section_banner("EDUCATION")
        for edu in education:
            deg = edu.get("degree") or "Degree"
            inst = edu.get("institution") or "University"
            field = edu.get("field_of_study") or ""
            start = edu.get("start_year") or ""
            end = edu.get("end_year") or ""
            years = f"{start} - {end}".strip(" -")
            grade = edu.get("grade") or ""

            p_edu = doc.add_paragraph()
            p_edu.paragraph_format.space_before = Pt(3)
            p_edu.paragraph_format.space_after = Pt(1)
            p_edu.paragraph_format.keep_with_next = True
            
            deg_title = f"{deg}{' in ' + field if field else ''}"
            r_deg = p_edu.add_run(deg_title)
            r_deg.bold = True
            r_deg.font.size = Pt(10.5)
            r_deg.font.name = "Georgia"

            if years:
                r_yr = p_edu.add_run(f"  {years}")
                r_yr.font.size = Pt(10)
                r_yr.font.name = "Georgia"
                r_yr.font.color.rgb = RGBColor(100, 116, 139)

            if inst:
                p_inst = doc.add_paragraph()
                p_inst.paragraph_format.space_after = Pt(2)
                r_inst = p_inst.add_run(inst)
                r_inst.font.size = Pt(10)
                r_inst.font.name = "Georgia"
                r_inst.font.color.rgb = RGBColor(51, 65, 85)

            if grade:
                p_gr = doc.add_paragraph()
                p_gr.paragraph_format.space_after = Pt(4)
                r_gr = p_gr.add_run(f"Score: {grade}")
                r_gr.font.size = Pt(9.5)
                r_gr.font.name = "Georgia"
                r_gr.font.color.rgb = RGBColor(100, 116, 139)

    # 5. TECHNICAL SKILLS
    skills = data.get("skills") or []
    if skills:
        add_section_banner("TECHNICAL SKILLS")
        cat_skills = categorize_skills_list(skills)
        for cat_label, cat_items in cat_skills:
            p_sk = doc.add_paragraph(style='List Bullet')
            p_sk.paragraph_format.space_after = Pt(2)
            r_lbl = p_sk.add_run(f"{cat_label}: ")
            r_lbl.bold = True
            r_lbl.font.size = Pt(10)
            r_lbl.font.name = "Georgia"
            r_it = p_sk.add_run(cat_items)
            r_it.font.size = Pt(10)
            r_it.font.name = "Georgia"

    # 6. PROJECTS
    projects = data.get("projects") or []
    if projects:
        add_section_banner("PROJECTS")
        for proj in projects:
            title = proj.get("title") or "Project"
            tech = proj.get("technologies") or ""
            desc = proj.get("description") or ""

            p_proj = doc.add_paragraph(style='List Bullet')
            p_proj.paragraph_format.space_after = Pt(3)
            
            r_title = p_proj.add_run(title)
            r_title.bold = True
            r_title.font.size = Pt(10.5)
            r_title.font.name = "Georgia"

            if tech:
                r_tech = p_proj.add_run(f" using {tech}.")
                r_tech.font.size = Pt(10)
                r_tech.font.name = "Georgia"

            if desc and desc.strip() and desc.strip() != title.strip():
                clean_desc = desc.strip().lstrip("-•*").strip()
                p_desc = doc.add_paragraph()
                p_desc.paragraph_format.left_indent = Inches(0.25)
                p_desc.paragraph_format.space_after = Pt(3)
                r_d = p_desc.add_run(clean_desc)
                r_d.font.size = Pt(9.5)
                r_d.font.name = "Georgia"

    # 7. WORK EXPERIENCE / INTERNSHIP
    experiences = data.get("experience") or []
    if experiences:
        add_section_banner("INTERNSHIP")
        for exp in experiences:
            pos = exp.get("position") or "Position"
            comp = exp.get("company") or "Company"
            dates = f"{exp.get('start_date', '')} - {exp.get('end_date', 'Present')}".strip(" -")
            
            p_exp = doc.add_paragraph(style='List Bullet')
            p_exp.paragraph_format.space_before = Pt(4)
            p_exp.paragraph_format.space_after = Pt(2)
            p_exp.paragraph_format.keep_with_next = True
            
            r_pos = p_exp.add_run(f"{pos} | {comp}")
            r_pos.bold = True
            r_pos.font.size = Pt(10.5)
            r_pos.font.name = "Georgia"

            if dates:
                r_dt = p_exp.add_run(f" | {dates}")
                r_dt.font.size = Pt(9.5)
                r_dt.font.name = "Georgia"
                r_dt.font.color.rgb = RGBColor(100, 116, 139)

            desc = exp.get("description")
            if desc and desc.strip():
                p_d = doc.add_paragraph()
                p_d.paragraph_format.left_indent = Inches(0.25)
                p_d.paragraph_format.space_after = Pt(4)
                r_d = p_d.add_run(desc.strip().lstrip("-•*").strip())
                r_d.font.size = Pt(9.5)
                r_d.font.name = "Georgia"

    # 8. REFERENCES
    add_section_banner("REFERENCES")
    p_ref = doc.add_paragraph()
    p_ref.paragraph_format.space_after = Pt(6)
    r_ref = p_ref.add_run("References will be provided upon request.")
    r_ref.font.size = Pt(10)
    r_ref.font.name = "Georgia"

    out = io.BytesIO()
    doc.save(out)
    return out.getvalue()


def generate_resume_pdf(data: dict) -> bytes:
    """
    Generates a pristine, ATS-compliant PDF document matching the structured
    grey-banner layout that is 100% extractable by PyMuPDF and resume parsers.
    """
    doc = fitz.open()
    page_width, page_height = 595.3, 841.9  # Standard A4 in points
    margin_x = 48.0
    margin_top = 44.0
    margin_bottom = 44.0
    usable_width = page_width - (2 * margin_x)

    current_page = doc.new_page(width=page_width, height=page_height)
    y = margin_top

    def check_page_break(needed_height: float):
        nonlocal current_page, y
        if y + needed_height > (page_height - margin_bottom):
            current_page = doc.new_page(width=page_width, height=page_height)
            y = margin_top

    candidate_name = data.get("candidate_name") or "Candidate Name"
    email = data.get("email") or ""
    phone = data.get("phone") or ""
    location = data.get("location") or ""
    linkedin = data.get("linkedin") or ""
    github = data.get("github") or ""

    # 1. Header: Candidate Name (Centered, Bold Serif)
    name_str = candidate_name.upper()
    approx_name_width = len(name_str) * 11.5
    name_x = max(margin_x, (page_width - approx_name_width) / 2.0)
    
    current_page.insert_text(
        fitz.Point(name_x, y + 18),
        name_str,
        fontsize=19,
        fontname="times-bold",
        color=(0.12, 0.16, 0.23)
    )
    y += 26

    # 2. Contact Details (Centered with | separators)
    contacts = [c.strip() for c in [location, phone, email, linkedin, github] if c and c.strip()]
    if not contacts and (email or phone):
        contacts = [c.strip() for c in [email, phone] if c and c.strip()]

    if contacts:
        contact_line = " | ".join(contacts)
        approx_contact_width = len(contact_line) * 5.0
        contact_x = max(margin_x, (page_width - approx_contact_width) / 2.0)
        
        current_page.insert_text(
            fitz.Point(contact_x, y + 8),
            contact_line,
            fontsize=8.5,
            fontname="helv",
            color=(0.20, 0.35, 0.60)
        )
        y += 18

    def draw_section_banner(title: str):
        """Draws a full-width light grey rounded capsule banner for the section header."""
        nonlocal y, current_page
        check_page_break(32)
        y += 4
        # Draw light grey banner rectangle (#E2E8F0 -> RGB 0.886, 0.910, 0.941)
        banner_rect = fitz.Rect(margin_x, y, page_width - margin_x, y + 17)
        current_page.draw_rect(banner_rect, color=None, fill=(0.886, 0.910, 0.941), radius=0.25)
        
        current_page.insert_text(
            fitz.Point(margin_x + 8, y + 12),
            title.upper(),
            fontsize=10.0,
            fontname="times-italic",
            color=(0.18, 0.22, 0.30)
        )
        y += 23

    def wrap_and_draw_text(text: str, fontsize: float = 9.5, is_bullet: bool = False, indent_extra: float = 0.0, color=(0.15, 0.20, 0.28)):
        nonlocal y
        if not text:
            return

        indent = margin_x + (12.0 if is_bullet else 0.0) + indent_extra
        box_width = usable_width - (12.0 if is_bullet else 0.0) - indent_extra
        
        chars_per_line = int(box_width / (fontsize * 0.48))
        lines = []
        words = text.split()
        current_line = []
        current_len = 0
        
        for w in words:
            if current_len + len(w) + 1 <= chars_per_line:
                current_line.append(w)
                current_len += len(w) + 1
            else:
                if current_line:
                    lines.append(" ".join(current_line))
                current_line = [w]
                current_len = len(w)
        if current_line:
            lines.append(" ".join(current_line))

        line_height = fontsize * 1.35
        block_height = len(lines) * line_height

        check_page_break(block_height + 4)

        for i, line in enumerate(lines):
            line_str = f"•  {line}" if (is_bullet and i == 0) else line
            x_pos = margin_x + 2.0 if (is_bullet and i == 0) else indent
            current_page.insert_text(
                fitz.Point(x_pos, y + fontsize + (i * line_height)),
                line_str,
                fontsize=fontsize,
                fontname="times-roman",
                color=color
            )
        y += block_height + 3

    # 3. OBJECTIVE
    summary = data.get("summary")
    if summary and summary.strip():
        draw_section_banner("OBJECTIVE")
        wrap_and_draw_text(summary.strip(), fontsize=9.5)
        y += 4

    # 4. EDUCATION
    education = data.get("education") or []
    if education:
        draw_section_banner("EDUCATION")
        for edu in education:
            deg = edu.get("degree") or "Degree"
            inst = edu.get("institution") or "University"
            field = edu.get("field_of_study") or ""
            start = edu.get("start_year") or ""
            end = edu.get("end_year") or ""
            years = f"{start} - {end}".strip(" -")
            grade = edu.get("grade") or ""

            check_page_break(24)
            deg_line = f"{deg}{' in ' + field if field else ''}"
            
            # Left: Degree / School
            current_page.insert_text(
                fitz.Point(margin_x, y + 10),
                deg_line,
                fontsize=10.0,
                fontname="times-bold",
                color=(0.10, 0.14, 0.22)
            )

            # Right: Years
            if years:
                years_x = page_width - margin_x - (len(years) * 5.8)
                current_page.insert_text(
                    fitz.Point(years_x, y + 10),
                    years,
                    fontsize=9.0,
                    fontname="times-roman",
                    color=(0.30, 0.35, 0.45)
                )
            y += 14

            if inst:
                current_page.insert_text(
                    fitz.Point(margin_x, y + 9),
                    inst,
                    fontsize=9.5,
                    fontname="times-roman",
                    color=(0.20, 0.25, 0.33)
                )
                y += 13

            if grade:
                current_page.insert_text(
                    fitz.Point(margin_x, y + 8),
                    f"Score: {grade}",
                    fontsize=9.0,
                    fontname="times-roman",
                    color=(0.35, 0.40, 0.50)
                )
                y += 12
            y += 2

    # 5. TECHNICAL SKILLS
    skills = data.get("skills") or []
    if skills:
        draw_section_banner("TECHNICAL SKILLS")
        cat_skills = categorize_skills_list(skills)
        for cat_label, cat_items in cat_skills:
            bullet_line = f"{cat_label}: {cat_items}"
            wrap_and_draw_text(bullet_line, fontsize=9.5, is_bullet=True)
        y += 4

    # 6. PROJECTS
    projects = data.get("projects") or []
    if projects:
        draw_section_banner("PROJECTS")
        for proj in projects:
            title = proj.get("title") or "Project"
            tech = proj.get("technologies") or ""
            desc = proj.get("description") or ""

            bullet_text = title
            if tech:
                bullet_text += f" using {tech}."
            wrap_and_draw_text(bullet_text, fontsize=9.5, is_bullet=True)

            if desc and desc.strip() and desc.strip() != title.strip():
                clean_desc = desc.strip().lstrip("-•*").strip()
                wrap_and_draw_text(clean_desc, fontsize=9.0, is_bullet=False, indent_extra=12.0)
        y += 4

    # 7. WORK EXPERIENCE / INTERNSHIP
    experiences = data.get("experience") or []
    if experiences:
        draw_section_banner("INTERNSHIP")
        for exp in experiences:
            pos = exp.get("position") or "Position"
            comp = exp.get("company") or "Company"
            dates = f"{exp.get('start_date', '')} - {exp.get('end_date', 'Present')}".strip(" -")
            desc = exp.get("description") or ""

            check_page_break(22)
            header_str = f"{pos} | {comp}"
            if dates:
                header_str += f" | {dates}"

            wrap_and_draw_text(header_str, fontsize=9.5, is_bullet=True)
            if desc and desc.strip():
                clean_desc = desc.strip().lstrip("-•*").strip()
                wrap_and_draw_text(clean_desc, fontsize=9.0, is_bullet=False, indent_extra=12.0)
        y += 4

    # 8. REFERENCES
    draw_section_banner("REFERENCES")
    wrap_and_draw_text("References will be provided upon request.", fontsize=9.5)

    return doc.tobytes()
