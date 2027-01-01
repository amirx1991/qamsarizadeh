from datetime import date

from django.db import migrations


def sync_pdf_content(apps, schema_editor):
    SiteProfile = apps.get_model("api", "SiteProfile")
    SkillGroup = apps.get_model("api", "SkillGroup")
    JourneyEntry = apps.get_model("api", "JourneyEntry")
    FeaturedProject = apps.get_model("api", "FeaturedProject")

    profile, _ = SiteProfile.objects.update_or_create(
        pk=1,
        defaults={
            "name": "Amirhossein Qamsarizadeh",
            "title": "Full-Stack Developer",
            "tagline": "11+ years · Django · React.js · Production systems",
            "bio": (
                "Senior Web Developer and Software Engineer with 11+ years of experience "
                "building scalable, high-performance web applications. Experienced across "
                "the full software development lifecycle, including architecture, frontend "
                "and backend development, testing, deployment, and optimization. Proficient in "
                "a wide range of modern technologies and passionate about delivering secure, "
                "maintainable, and user-focused solutions. A collaborative team player who "
                "also excels in independently leading projects from concept to production."
            ),
            "location": "Tehran, Iran",
            "email": "a.qamsari@gmail.com",
            "phone": "09162368936",
            "site_url": "http://qamsarizadeh.ir",
            "github_url": "https://github.com/amirx1991",
            "linkedin_url": "https://www.linkedin.com/in/amirhossein-qamsarizadeh/",
            "years_experience": 11,
        },
    )

    SkillGroup.objects.filter(profile=profile).delete()
    groups = [
        ("Backend", "Python, Django, FastAPI, Celery, REST APIs", 0),
        ("Frontend", "React.js, JavaScript, HTML, CSS", 1),
        ("Data", "PostgreSQL, MySQL, SQL Server, MongoDB, Redis, Elasticsearch, Kibana", 2),
        ("Platform", "Docker, Kubernetes, K3s, Nginx, AWS, CI/CD, Git", 3),
        ("Delivery", "Agile, WebSockets, testing, AFTA security compliance", 4),
    ]
    for name, skills, order in groups:
        SkillGroup.objects.create(
            profile=profile, name=name, skills=skills, sort_order=order
        )

    JourneyEntry.objects.filter(profile=profile).delete()
    entries = [
        {
            "kind": "experience",
            "start_date": date(2023, 1, 1),
            "end_date": None,
            "role": "Full-Stack Developer",
            "company": "Modiran Hoosh Robat Ilia",
            "location": "Tehran · Mehra",
            "summary": (
                "AI-focused company specializing in machine learning, computer vision, "
                "NLP, and robotics."
            ),
            "bullets": [
                "Developed and maintained full-stack web applications using Django, FastAPI, React.js, PostgreSQL, Docker, and RESTful APIs.",
                "Integrated AI services, optimized application performance, and owned AFTA Lab security compliance testing through deployment.",
                "Led application testing, debugging, and deployment of production systems.",
            ],
            "sort_order": 0,
        },
        {
            "kind": "experience",
            "start_date": date(2021, 1, 1),
            "end_date": date(2023, 12, 31),
            "role": "Backend Developer",
            "company": "Kimia Anformatic Gostar Iranian",
            "location": "Tehran",
            "summary": "",
            "bullets": [
                "Designed and implemented an advanced dynamic form builder using Django and React.js to collect medical and treatment history from 50,000+ patients.",
                "Built flexible form architecture for complex, customizable healthcare forms, enabling efficient data analysis, automated reporting, and data-driven clinical decision-making.",
            ],
            "sort_order": 1,
        },
        {
            "kind": "experience",
            "start_date": date(2018, 1, 1),
            "end_date": date(2019, 12, 31),
            "role": "Backend Developer",
            "company": "Pars Pooyesh Fanavar",
            "location": "Tehran",
            "summary": (
                "Knowledge-based technology company with 20+ years in cybersecurity, "
                "network infrastructure, IT, and ICT for enterprise and government."
            ),
            "bullets": [
                "Built backend services for organizational clients in security-conscious enterprise environments.",
            ],
            "sort_order": 2,
        },
        {
            "kind": "education",
            "start_date": date(2011, 1, 1),
            "end_date": date(2015, 12, 31),
            "role": "B.Sc., Payam Noor University of Kashan",
            "company": "",
            "location": "Kashan",
            "summary": "",
            "bullets": [
                "Thesis-based 3D routing optimization algorithm for wireless sensor networks using genetic algorithms, balancing energy, distance, and spatial dimensions.",
            ],
            "sort_order": 3,
        },
    ]
    for entry in entries:
        JourneyEntry.objects.create(profile=profile, **entry)

    FeaturedProject.objects.filter(profile=profile).delete()
    projects = [
        {
            "title": "Gold trading dashboard",
            "year": 2025,
            "subtitle": "Design & Developer",
            "stack": "Django · FastAPI · React.js · WebSockets",
            "description_bullets": [
                "Real-time trading dashboard with asynchronous WebSocket communication for low-latency market data and scalable high-frequency transactions.",
            ],
            "sort_order": 0,
        },
        {
            "title": "Dental domain chatbot",
            "year": 2024,
            "subtitle": "Design & Developer",
            "stack": "Django · FastAPI · React.js · Rasa · Channels · PostgreSQL · Redis · Docker · Nginx",
            "description_bullets": [
                "AI-powered patient assistant with async APIs, WebSockets, and background jobs — handled 1,500+ live inquiries reliably.",
            ],
            "sort_order": 1,
        },
        {
            "title": "Medical case management system",
            "year": 2023,
            "subtitle": "Organisation",
            "stack": "Django · FastAPI · React.js · PostgreSQL · Celery · Redis · Docker · K3s",
            "description_bullets": [
                "Secure case system with Celery-backed reporting, RBAC, national healthcare integration, deployed on Kubernetes (K3s).",
            ],
            "sort_order": 2,
        },
    ]
    for project in projects:
        FeaturedProject.objects.create(profile=profile, **project)


def noop(apps, schema_editor):
    pass


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0002_seed_resume_content"),
    ]

    operations = [
        migrations.RunPython(sync_pdf_content, noop),
    ]