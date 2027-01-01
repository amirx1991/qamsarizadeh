from datetime import date

from django.db import migrations


def seed_content(apps, schema_editor):
    SiteProfile = apps.get_model("api", "SiteProfile")
    HighlightStat = apps.get_model("api", "HighlightStat")
    SkillGroup = apps.get_model("api", "SkillGroup")
    JourneyEntry = apps.get_model("api", "JourneyEntry")
    FeaturedProject = apps.get_model("api", "FeaturedProject")

    profile, _ = SiteProfile.objects.update_or_create(
        pk=1,
        defaults={
            "name": "Amirhossein Qamsarizadeh",
            "title": "Senior Full-Stack Engineer",
            "tagline": "11 years · Django and React.js · Python",
            "bio": (
                "I ship web products on Django and React.js, from the data model to the "
                "screen and the production deploy. Eleven years of that work includes a "
                "clinical platform used by more than 50,000 patients, a dental chatbot "
                "under live load, and a trading dashboard on WebSockets. I run services "
                "with Docker and Kubernetes, and I have taken releases through AFTA "
                "security compliance. In the team I work with now, Claude and Codex are "
                "part of implementation and code review. Architecture, security, and the "
                "merge stay with the engineers."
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

    HighlightStat.objects.filter(profile=profile).delete()
    highlights = [
        ("Patients on platform", "50k+", 0),
        ("Dental chatbot inquiries", "1,500+", 1),
        ("Production platform", "Kubernetes", 2),
    ]
    for label, value, order in highlights:
        HighlightStat.objects.create(
            profile=profile, label=label, value=value, sort_order=order
        )

    SkillGroup.objects.filter(profile=profile).delete()
    groups = [
        ("Backend", "Python, Django, FastAPI, Celery, REST APIs", 0),
        ("Frontend", "React.js, JavaScript, HTML, CSS", 1),
        (
            "Data",
            "PostgreSQL, Redis, MySQL, SQL Server, MongoDB, Elasticsearch, Kibana",
            2,
        ),
        ("Platform", "Docker, Kubernetes, K3s, Nginx, AWS, CI/CD, Git", 3),
        (
            "Team",
            "Claude and Codex, used together for implementation and review",
            4,
        ),
        (
            "Delivery",
            "Agile, WebSockets, testing, AFTA security compliance",
            5,
        ),
    ]
    for name, skills, order in groups:
        SkillGroup.objects.create(
            profile=profile, name=name, skills=skills, sort_order=order
        )

    JourneyEntry.objects.filter(profile=profile).delete()
    jobs = [
        {
            "kind": "experience",
            "start_date": date(2023, 1, 1),
            "end_date": None,
            "role": "Full-Stack Developer",
            "company": "Modiran Hoosh Robat Ilia",
            "location": "Mehra · Tehran",
            "summary": (
                "An AI company working in machine learning, computer vision, natural "
                "language processing, and robotics."
            ),
            "bullets": [
                "Build and maintain production applications with Django, FastAPI, React.js, and PostgreSQL, packaged in Docker and deployed on Kubernetes.",
                "Integrate AI services into the product, then test, debug, and tune performance until the release holds up in production.",
                "Own AFTA lab security compliance for the applications, through testing and into deployment.",
                "Work with the team in Claude and Codex for implementation and code review. Design and the final merge stay with the engineers.",
            ],
            "sort_order": 0,
        },
        {
            "kind": "experience",
            "start_date": date(2021, 1, 1),
            "end_date": None,
            "role": "Co-Founder & Full-Stack Engineer",
            "company": "Sialk Samaneh Novin Pars",
            "location": "Tehran",
            "summary": "",
            "bullets": [
                "Co-founded the company and led engineering from the shape of the product through to release.",
                "Designed a dynamic form builder in Django and React.js that collected medical and treatment history from more than 50,000 patients.",
                "Clinics change fields often. The form architecture stayed flexible, and the same data still fed analysis and automated reports.",
                "Those reports supported clinical decisions and made a large health record practical to work with.",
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
                "Knowledge-based company, 20+ years in cybersecurity, network "
                "infrastructure, IT, and ICT for enterprise and government."
            ),
            "bullets": [
                "Built backend services for organizational clients, alongside the company’s security and infrastructure work.",
                "Focused on software that had to stay reliable in environments where network and security delivery were part of the same engagement.",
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
                "Thesis, published with the degree: a 3D routing algorithm for wireless sensor networks. A genetic algorithm balances energy, distance, and spatial layout.",
            ],
            "sort_order": 3,
        },
    ]
    for job in jobs:
        JourneyEntry.objects.create(profile=profile, **job)

    FeaturedProject.objects.filter(profile=profile).delete()
    projects = [
        {
            "title": "Gold trading dashboard",
            "year": 2025,
            "subtitle": "Design & build",
            "stack": "Django · FastAPI · React.js · WebSockets",
            "description_bullets": [
                "Built a live trading screen. Ordinary request cycles were too slow for price movement, so updates travel over asynchronous WebSockets.",
                "Traders get faster ticks, and the same path is built to carry high-frequency traffic.",
            ],
            "github_repo_slug": "",
            "sort_order": 0,
        },
        {
            "title": "Dental chatbot",
            "year": 2024,
            "subtitle": "Design & build",
            "stack": "Django · FastAPI · React.js · Rasa · Channels · PostgreSQL · Redis · Docker · Nginx",
            "description_bullets": [
                "Shipped a patient assistant that answers common questions and keeps a live conversation. Async APIs, WebSockets, and background jobs carry the load.",
                "The service has handled more than 1,500 live inquiries without dropping the conversation into a slow request cycle.",
            ],
            "github_repo_slug": "",
            "sort_order": 1,
        },
        {
            "title": "Medical case management",
            "year": 2023,
            "subtitle": "Product",
            "stack": "Django · FastAPI · React.js · PostgreSQL · Celery · Redis · Docker · Kubernetes (K3s)",
            "description_bullets": [
                "Built a secure case system for clinical work. Large volumes and heavy reports were blocking staff, so APIs, Celery jobs, and generated reports took that work off the request path.",
                "Role-based access stayed in the design, and the system connects to national healthcare services. It runs on Kubernetes via K3s.",
            ],
            "github_repo_slug": "",
            "sort_order": 2,
        },
    ]
    for project in projects:
        FeaturedProject.objects.create(profile=profile, **project)


def unseed(apps, schema_editor):
    SiteProfile = apps.get_model("api", "SiteProfile")
    SiteProfile.objects.filter(pk=1).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_content, unseed),
    ]