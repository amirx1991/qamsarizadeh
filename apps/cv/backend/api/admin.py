from django.contrib import admin, messages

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


class HighlightStatInline(admin.TabularInline):
    model = HighlightStat
    extra = 0


class SkillGroupInline(admin.TabularInline):
    model = SkillGroup
    extra = 0


@admin.register(SiteProfile)
class SiteProfileAdmin(admin.ModelAdmin):
    inlines = [HighlightStatInline, SkillGroupInline]
    list_display = ("name", "title", "years_experience", "location")

    def has_add_permission(self, request):
        return not SiteProfile.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(JourneyEntry)
class JourneyEntryAdmin(admin.ModelAdmin):
    list_display = ("role", "company", "start_date", "end_date", "kind")
    list_filter = ("kind",)
    ordering = ("-start_date",)


@admin.register(FeaturedProject)
class FeaturedProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "year", "sort_order")
    ordering = ("sort_order", "-year")


@admin.register(CvDocument)
class CvDocumentAdmin(admin.ModelAdmin):
    list_display = ("id", "filename_display", "uploaded_at", "is_current")
    list_filter = ("is_current",)
    readonly_fields = ("uploaded_at",)
    actions = ["make_current"]

    @admin.display(description="File")
    def filename_display(self, obj: CvDocument) -> str:
        return obj.file.name.split("/")[-1] if obj.file else "—"

    @admin.action(description="Set as current CV")
    def make_current(self, request, queryset):
        if queryset.count() != 1:
            self.message_user(
                request,
                "Select exactly one CV to set as current.",
                level=messages.ERROR,
            )
            return
        doc = queryset.first()
        doc.is_current = True
        doc.save()
        self.message_user(request, f"CV {doc.pk} is now current.")


@admin.register(GitHubRepository)
class GitHubRepositoryAdmin(admin.ModelAdmin):
    list_display = (
        "full_name",
        "language",
        "stargazers_count",
        "pinned",
        "hidden",
        "fork",
        "archived",
        "last_synced",
    )
    list_filter = ("pinned", "hidden", "fork", "archived", "language")
    search_fields = ("name", "full_name", "description")
    list_editable = ("pinned", "hidden")


@admin.register(Certification)
class CertificationAdmin(admin.ModelAdmin):
    list_display = ("name", "issuer", "issued_date", "expiry_date", "sort_order")
    search_fields = ("name", "issuer", "credential_id")
    ordering = ("sort_order", "-issued_date")