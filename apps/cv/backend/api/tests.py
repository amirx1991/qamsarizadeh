from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory

from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework.test import APIRequestFactory

from .models import Certification, CvDocument, SiteProfile
from .serializers import CvDocumentSerializer
from .views import (
    CertificationsView,
    HealthView,
    JourneyView,
    ProfileView,
    ProjectsView,
)


class CvDocumentSerializerTests(TestCase):
    @override_settings(PUBLIC_BASE_URL="http://localhost")
    def test_cv_url_uses_absolute_media_path(self):
        document = CvDocument(file="cv/resume.pdf")

        data = CvDocumentSerializer(document).data

        self.assertEqual(data["url"], "http://localhost/media/cv/resume.pdf")


class SeedDefaultCvCommandTests(TestCase):
    def test_seeds_bundled_cv_when_database_has_no_cv_records(self):
        with TemporaryDirectory() as media_root:
            cv_path = Path(media_root) / "cv" / "qamsari-cv.pdf"
            cv_path.parent.mkdir()
            cv_path.write_bytes(b"%PDF-test")

            with override_settings(MEDIA_ROOT=media_root):
                call_command("seed_default_cv", verbosity=0)

        document = CvDocument.objects.get()
        self.assertEqual(document.file.name, "cv/qamsari-cv.pdf")
        self.assertTrue(document.is_current)

    def test_seeds_bundled_cv_if_existing_records_are_all_archived(self):
        CvDocument.objects.create(
            file="cv/archived.pdf",
            is_current=False,
        )

        with TemporaryDirectory() as media_root:
            cv_path = Path(media_root) / "cv" / "qamsari-cv.pdf"
            cv_path.parent.mkdir()
            cv_path.write_bytes(b"%PDF-test")

            with override_settings(MEDIA_ROOT=media_root):
                call_command("seed_default_cv", verbosity=0)

        self.assertEqual(CvDocument.objects.count(), 2)
        self.assertEqual(
            CvDocument.objects.get(is_current=True).file.name,
            "cv/qamsari-cv.pdf",
        )


class HealthAndCertificationsApiTests(TestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

    def test_health_endpoint_returns_ok(self):
        request = self.factory.get("/api/v1/health/")
        response = HealthView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "ok")
        self.assertEqual(response.data["service"], "cv-backend")
        self.assertEqual(response.data["database"], "ok")

    def test_certifications_endpoint_returns_profile_certifications(self):
        profile = SiteProfile.load()
        Certification.objects.create(
            profile=profile,
            name="Certified Kubernetes Administrator",
            issuer="CNCF",
            issued_date=date(2025, 5, 1),
            credential_id="CKA-1234",
            credential_url="https://training.linuxfoundation.org/",
            sort_order=1,
        )
        request = self.factory.get("/api/v1/certifications/")
        response = CertificationsView.as_view()(request)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["name"], "Certified Kubernetes Administrator")
        self.assertEqual(response.data[0]["issuer"], "CNCF")

    def test_profile_journey_and_projects_endpoints_return_200(self):
        self.assertEqual(
            ProfileView.as_view()(self.factory.get("/api/v1/profile/")).status_code,
            200,
        )
        self.assertEqual(
            JourneyView.as_view()(self.factory.get("/api/v1/journey/")).status_code,
            200,
        )
        self.assertEqual(
            ProjectsView.as_view()(self.factory.get("/api/v1/projects/")).status_code,
            200,
        )
