from django.db import models
from django.db.models import Q


class SiteProfile(models.Model):
    name = models.CharField(max_length=200)
    title = models.CharField(max_length=200)
    tagline = models.CharField(max_length=300, blank=True)
    bio = models.TextField()
    location = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    site_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    years_experience = models.PositiveSmallIntegerField(default=11)
    portrait = models.ImageField(upload_to="portraits/", blank=True, null=True)

    class Meta:
        verbose_name = "site profile"
        verbose_name_plural = "site profile"

    def __str__(self) -> str:
        return self.name

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1, defaults={"name": "Portfolio"})
        return obj


class HighlightStat(models.Model):
    profile = models.ForeignKey(
        SiteProfile, on_delete=models.CASCADE, related_name="highlights"
    )
    label = models.CharField(max_length=120)
    value = models.CharField(max_length=80)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return f"{self.value} {self.label}"


class SkillGroup(models.Model):
    profile = models.ForeignKey(
        SiteProfile, on_delete=models.CASCADE, related_name="skill_groups"
    )
    name = models.CharField(max_length=80)
    skills = models.TextField(
        help_text="Comma-separated list of skills for this group."
    )
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return self.name

    @property
    def skills_list(self) -> list[str]:
        return [s.strip() for s in self.skills.split(",") if s.strip()]


class JourneyEntry(models.Model):
    class EntryKind(models.TextChoices):
        EXPERIENCE = "experience", "Experience"
        EDUCATION = "education", "Education"

    profile = models.ForeignKey(
        SiteProfile, on_delete=models.CASCADE, related_name="journey_entries"
    )
    kind = models.CharField(
        max_length=20, choices=EntryKind.choices, default=EntryKind.EXPERIENCE
    )
    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True)
    role = models.CharField(max_length=200)
    company = models.CharField(max_length=200, blank=True)
    location = models.CharField(max_length=200, blank=True)
    summary = models.TextField(blank=True)
    bullets = models.JSONField(default=list, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["-start_date", "sort_order", "id"]
        verbose_name_plural = "journey entries"

    def __str__(self) -> str:
        return f"{self.role} ({self.start_date})"


class FeaturedProject(models.Model):
    profile = models.ForeignKey(
        SiteProfile, on_delete=models.CASCADE, related_name="featured_projects"
    )
    title = models.CharField(max_length=200)
    year = models.PositiveSmallIntegerField()
    subtitle = models.CharField(max_length=120, blank=True)
    stack = models.CharField(max_length=500, blank=True)
    description_bullets = models.JSONField(default=list, blank=True)
    github_repo_slug = models.CharField(
        max_length=200, blank=True, help_text="Optional GitHub repo name (slug only)."
    )
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "-year", "id"]

    def __str__(self) -> str:
        return self.title


class CvDocument(models.Model):
    file = models.FileField(upload_to="cv/")
    uploaded_at = models.DateTimeField(auto_now_add=True)
    is_current = models.BooleanField(default=False)

    class Meta:
        ordering = ["-uploaded_at"]

    def __str__(self) -> str:
        status = "current" if self.is_current else "archived"
        return f"CV {self.pk} ({status})"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.is_current:
            CvDocument.objects.filter(is_current=True).exclude(pk=self.pk).update(
                is_current=False
            )


class GitHubRepository(models.Model):
    github_id = models.PositiveBigIntegerField(unique=True)
    name = models.CharField(max_length=200)
    full_name = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    html_url = models.URLField()
    language = models.CharField(max_length=80, blank=True)
    stargazers_count = models.PositiveIntegerField(default=0)
    fork = models.BooleanField(default=False)
    archived = models.BooleanField(default=False)
    pinned = models.BooleanField(
        default=False, help_text="Show prominently on the site."
    )
    hidden = models.BooleanField(
        default=False, help_text="Hide from public API even if synced."
    )
    last_synced = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-pinned", "-stargazers_count", "name"]
        verbose_name = "GitHub repository"
        verbose_name_plural = "GitHub repositories"

    def __str__(self) -> str:
        return self.full_name

    @classmethod
    def public_queryset(cls):
        from django.conf import settings

        username = getattr(settings, "GITHUB_USERNAME", "")
        qs = cls.objects.filter(hidden=False).filter(
            Q(pinned=True) | Q(fork=False, archived=False)
        )
        if username:
            qs = qs.exclude(name__iexact=username)
        return qs


class Certification(models.Model):
    profile = models.ForeignKey(
        SiteProfile, on_delete=models.CASCADE, related_name="certifications"
    )
    name = models.CharField(max_length=200)
    issuer = models.CharField(max_length=200)
    issued_date = models.DateField(blank=True, null=True)
    expiry_date = models.DateField(blank=True, null=True)
    credential_id = models.CharField(max_length=120, blank=True)
    credential_url = models.URLField(blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "-issued_date", "id"]

    def __str__(self) -> str:
        return f"{self.name} — {self.issuer}"