from django.conf import settings as django_settings
from rest_framework import serializers

from .experience import tagline_with_years, years_of_experience
from .models import (
    Certification,
    CvDocument,
    FeaturedProject,
    GitHubRepository,
    HighlightStat,
    JourneyEntry,
    SiteProfile,
    SkillGroup,
)


class HighlightStatSerializer(serializers.ModelSerializer):
    class Meta:
        model = HighlightStat
        fields = ("label", "value", "sort_order")


class SkillGroupSerializer(serializers.ModelSerializer):
    skills = serializers.SerializerMethodField()

    class Meta:
        model = SkillGroup
        fields = ("name", "skills", "sort_order")

    def get_skills(self, obj: SkillGroup) -> list[str]:
        return obj.skills_list


class SiteProfileSerializer(serializers.ModelSerializer):
    highlights = HighlightStatSerializer(many=True, read_only=True)
    skill_groups = SkillGroupSerializer(many=True, read_only=True)
    portrait_url = serializers.SerializerMethodField()
    years_experience = serializers.SerializerMethodField()
    tagline = serializers.SerializerMethodField()
    jalali_year = serializers.SerializerMethodField()

    class Meta:
        model = SiteProfile
        fields = (
            "name",
            "title",
            "tagline",
            "bio",
            "location",
            "email",
            "phone",
            "site_url",
            "github_url",
            "linkedin_url",
            "years_experience",
            "jalali_year",
            "portrait_url",
            "highlights",
            "skill_groups",
        )

    def get_years_experience(self, obj: SiteProfile) -> int:
        return years_of_experience()

    def get_tagline(self, obj: SiteProfile) -> str:
        years = years_of_experience()
        return tagline_with_years(obj.tagline, years)

    def get_jalali_year(self, obj: SiteProfile) -> int:
        from .experience import current_jalali_year

        return current_jalali_year()

    def get_portrait_url(self, obj: SiteProfile) -> str | None:
        if obj.portrait:
            return _public_media_url(self.context.get("request"), obj.portrait.url)
        return None


class JourneyEntrySerializer(serializers.ModelSerializer):
    is_current = serializers.SerializerMethodField()

    class Meta:
        model = JourneyEntry
        fields = (
            "kind",
            "start_date",
            "end_date",
            "is_current",
            "role",
            "company",
            "location",
            "summary",
            "bullets",
            "sort_order",
        )

    def get_is_current(self, obj: JourneyEntry) -> bool:
        return obj.end_date is None


class FeaturedProjectSerializer(serializers.ModelSerializer):
    stack_tags = serializers.SerializerMethodField()

    class Meta:
        model = FeaturedProject
        fields = (
            "title",
            "year",
            "subtitle",
            "stack",
            "stack_tags",
            "description_bullets",
            "github_repo_slug",
            "sort_order",
        )

    def get_stack_tags(self, obj: FeaturedProject) -> list[str]:
        if not obj.stack:
            return []
        return [t.strip() for t in obj.stack.replace("·", ",").split(",") if t.strip()]


class GitHubRepositorySerializer(serializers.ModelSerializer):
    class Meta:
        model = GitHubRepository
        fields = (
            "name",
            "full_name",
            "description",
            "html_url",
            "language",
            "stargazers_count",
            "fork",
            "archived",
            "pinned",
            "last_synced",
        )


class CvDocumentSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()
    filename = serializers.SerializerMethodField()

    class Meta:
        model = CvDocument
        fields = ("url", "filename", "uploaded_at")

    def get_url(self, obj: CvDocument) -> str:
        return _public_media_url(self.context.get("request"), obj.file.url)

    def get_filename(self, obj: CvDocument) -> str:
        return obj.file.name.split("/")[-1]


class CertificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certification
        fields = (
            "name",
            "issuer",
            "issued_date",
            "expiry_date",
            "credential_id",
            "credential_url",
            "sort_order",
        )


def _public_media_url(request, url: str) -> str:
    base = getattr(django_settings, "PUBLIC_BASE_URL", "")
    if base:
        return f"{base}{url}"
    if request:
        return request.build_absolute_uri(url)
    return url