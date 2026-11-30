import pytest
from app.simulator_engine.document_exporter import generate_resume_docx, generate_resume_pdf
from app.resume_parser.docx_extractor import extract_text_from_docx
from app.resume_parser.pdf_extractor import extract_text_from_pdf
from app.resume_parser.section_detector import detect_sections

@pytest.fixture
def sample_resume_data():
    return {
        "candidate_name": "Jordan Lee",
        "email": "jordan.lee@example.com",
        "phone": "+1 (555) 345-6789",
        "summary": "Full Stack Software Engineer with deep expertise in Java, Spring Boot, React, and PostgreSQL.",
        "skills": ["Java", "Spring Boot", "React", "PostgreSQL", "Docker", "REST API"],
        "experience": [
            {
                "company": "Apex Technologies",
                "position": "Software Engineer",
                "location": "San Francisco, CA",
                "start_date": "2021",
                "end_date": "Present",
                "description": "- Developed event-driven microservices processing 1M events daily.\n- Optimized SQL queries improving database throughput by 30%."
            }
        ],
        "projects": [
            {
                "title": "Distributed Task Scheduler",
                "technologies": "Java, Spring Boot, Redis",
                "description": "- Built fault-tolerant job scheduler with automatic failover."
            }
        ],
        "education": [
            {
                "degree": "Bachelor of Technology",
                "institution": "Stanford University",
                "field_of_study": "Computer Science",
                "start_year": 2017,
                "end_year": 2021
            }
        ]
    }

def test_generate_docx_export(sample_resume_data):
    docx_bytes = generate_resume_docx(sample_resume_data)
    assert docx_bytes[:4] == b"PK\x03\x04"
    text, warnings = extract_text_from_docx(docx_bytes)
    assert "JORDAN LEE" in text.upper()
    assert "jordan.lee@example.com" in text
    sections = detect_sections(text)
    assert sections.get("summary") is not None
    assert sections.get("skills") is not None
    assert sections.get("experience") is not None
    assert sections.get("projects") is not None
    assert sections.get("education") is not None

def test_generate_pdf_export(sample_resume_data):
    pdf_bytes = generate_resume_pdf(sample_resume_data)
    assert pdf_bytes[:4] == b"%PDF"
    text, warnings = extract_text_from_pdf(pdf_bytes)
    assert "JORDAN LEE" in text.upper()
    assert "jordan.lee@example.com" in text
    sections = detect_sections(text)
    assert sections.get("summary") is not None
    assert sections.get("skills") is not None
    assert sections.get("experience") is not None
    assert sections.get("projects") is not None
    assert sections.get("education") is not None
