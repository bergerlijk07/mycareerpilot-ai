"""seed data for onboarding dropdowns

Revision ID: 001_seed_data
"""
from alembic import op
import sqlalchemy as sa

revision = '001_seed_data'
down_revision = '000_initial_schema'
branch_labels = None
depends_on = None

JOB_ROLES = [
    ("Software Engineer", "Engineering"), ("Senior Software Engineer", "Engineering"),
    ("Staff Engineer", "Engineering"), ("Principal Engineer", "Engineering"),
    ("Frontend Developer", "Engineering"), ("Backend Developer", "Engineering"),
    ("Full Stack Developer", "Engineering"), ("DevOps Engineer", "Engineering"),
    ("Data Engineer", "Engineering"), ("ML Engineer", "Engineering"),
    ("AI Engineer", "Engineering"), ("Cloud Engineer", "Engineering"),
    ("Mobile Developer", "Engineering"), ("QA Engineer", "Engineering"),
    ("Engineering Manager", "Management"), ("Technical Lead", "Management"),
    ("VP of Engineering", "Management"), ("CTO", "Management"),
    ("Product Manager", "Product"), ("Senior Product Manager", "Product"),
    ("Product Designer", "Design"), ("UX Designer", "Design"),
    ("UI Designer", "Design"), ("Data Scientist", "Data"),
    ("Data Analyst", "Data"), ("Business Analyst", "Business"),
    ("Project Manager", "Management"), ("Scrum Master", "Management"),
    ("Solutions Architect", "Architecture"), ("System Architect", "Architecture"),
]

CITIES = [
    ("San Francisco", "CA", "USA"), ("New York", "NY", "USA"),
    ("Seattle", "WA", "USA"), ("Austin", "TX", "USA"),
    ("Los Angeles", "CA", "USA"), ("Chicago", "IL", "USA"),
    ("Boston", "MA", "USA"), ("Denver", "CO", "USA"),
    ("Portland", "OR", "USA"), ("Atlanta", "GA", "USA"),
    ("Miami", "FL", "USA"), ("Dallas", "TX", "USA"),
    ("San Jose", "CA", "USA"), ("Washington", "DC", "USA"),
    ("Toronto", "ON", "Canada"), ("Vancouver", "BC", "Canada"),
    ("Montreal", "QC", "Canada"), ("Calgary", "AB", "Canada"),
    ("London", None, "UK"), ("Berlin", None, "Germany"),
    ("Amsterdam", None, "Netherlands"), ("Dublin", None, "Ireland"),
    ("Singapore", None, "Singapore"), ("Sydney", None, "Australia"),
    ("Melbourne", None, "Australia"), ("Bangalore", None, "India"),
    ("Remote", None, "Global"),
]

INDUSTRIES = [
    "Technology", "Finance & Banking", "Healthcare", "E-commerce",
    "SaaS", "AI & Machine Learning", "Cybersecurity", "Cloud Computing",
    "Gaming", "Media & Entertainment", "Education", "Real Estate",
    "Automotive", "Aerospace", "Energy", "Consulting",
    "Telecommunications", "Insurance", "Logistics", "Government",
]

SKILLS = [
    ("Python", "Programming"), ("JavaScript", "Programming"), ("TypeScript", "Programming"),
    ("Java", "Programming"), ("Go", "Programming"), ("Rust", "Programming"),
    ("C++", "Programming"), ("C#", "Programming"), ("Ruby", "Programming"),
    ("PHP", "Programming"), ("Swift", "Programming"), ("Kotlin", "Programming"),
    ("React", "Frontend"), ("Vue.js", "Frontend"), ("Angular", "Frontend"),
    ("Next.js", "Frontend"), ("TailwindCSS", "Frontend"), ("HTML/CSS", "Frontend"),
    ("Node.js", "Backend"), ("Django", "Backend"), ("FastAPI", "Backend"),
    ("Spring Boot", "Backend"), ("Express.js", "Backend"), (".NET", "Backend"),
    ("AWS", "Cloud"), ("Azure", "Cloud"), ("GCP", "Cloud"),
    ("Docker", "DevOps"), ("Kubernetes", "DevOps"), ("Terraform", "DevOps"),
    ("CI/CD", "DevOps"), ("Jenkins", "DevOps"), ("GitHub Actions", "DevOps"),
    ("PostgreSQL", "Database"), ("MongoDB", "Database"), ("Redis", "Database"),
    ("MySQL", "Database"), ("DynamoDB", "Database"), ("Elasticsearch", "Database"),
    ("TensorFlow", "AI/ML"), ("PyTorch", "AI/ML"), ("LLMs", "AI/ML"),
    ("NLP", "AI/ML"), ("Computer Vision", "AI/ML"), ("MLOps", "AI/ML"),
    ("REST APIs", "Architecture"), ("GraphQL", "Architecture"), ("Microservices", "Architecture"),
    ("System Design", "Architecture"), ("Event-Driven", "Architecture"),
    ("Agile", "Methodology"), ("Scrum", "Methodology"), ("Leadership", "Soft Skills"),
    ("Communication", "Soft Skills"), ("Problem Solving", "Soft Skills"),
]


def upgrade() -> None:
    # Seed testimonials
    op.execute("""INSERT INTO testimonials (name, role, text, rating, is_active, created_at, updated_at) VALUES
        ('Sarah K.', 'Software Engineer', 'I went from spending 3 hours a day on applications to reviewing 5 perfectly matched jobs each morning. Got my dream role in 2 weeks.', 5, true, NOW(), NOW()),
        ('Marcus T.', 'Product Manager', 'The tailored resumes are incredible. Each one highlights exactly what the employer is looking for from my actual experience.', 5, true, NOW(), NOW()),
        ('Priya R.', 'Data Scientist', 'Salary insights saved me from underselling myself. I negotiated 20% higher because I knew the market range.', 5, true, NOW(), NOW()),
        ('James L.', 'DevOps Engineer', 'Applied to 3 jobs CareerPilot found me. Got interviews at all 3. The ATS optimization actually works.', 5, true, NOW(), NOW()),
        ('Emily C.', 'UX Designer', 'The cover letters sound like me, not a robot. Hiring managers commented on how personalized my applications were.', 5, true, NOW(), NOW()),
        ('David W.', 'Engineering Manager', 'As a busy manager exploring new roles, having AI handle the search and prep overnight was a game-changer.', 5, true, NOW(), NOW())
    """)

    # Seed job roles
    op.execute(
        "INSERT INTO seed_job_roles (name, category, is_active) VALUES " +
        ", ".join(f"('{name}', '{cat}', true)" for name, cat in JOB_ROLES)
    )
    # Seed cities
    op.execute(
        "INSERT INTO seed_cities (name, state, country, is_active) VALUES " +
        ", ".join(
            f"('{name}', {'NULL' if not state else repr(state)}, '{country}', true)"
            for name, state, country in CITIES
        )
    )
    # Seed industries
    op.execute(
        "INSERT INTO seed_industries (name, is_active) VALUES " +
        ", ".join(f"('{name}', true)" for name in INDUSTRIES)
    )
    # Seed skills
    op.execute(
        "INSERT INTO seed_skills (name, category, is_active) VALUES " +
        ", ".join(f"('{name}', '{cat}', true)" for name, cat in SKILLS)
    )


def downgrade() -> None:
    op.execute("DELETE FROM seed_skills")
    op.execute("DELETE FROM seed_industries")
    op.execute("DELETE FROM seed_cities")
    op.execute("DELETE FROM seed_job_roles")
