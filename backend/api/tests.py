from pathlib import Path
from tempfile import TemporaryDirectory

from django.core.management import call_command
from django.test import TestCase, override_settings

from .models import CvDocument
from .serializers import CvDocumentSerializer

# Create your tests here.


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

    def test_does_not_replace_existing_cv_records(self):
        existing = CvDocument.objects.create(
            file="cv/archived.pdf",
            is_current=False,
        )

        call_command("seed_default_cv", verbosity=0)

        self.assertEqual(CvDocument.objects.count(), 1)
        self.assertFalse(CvDocument.objects.get(pk=existing.pk).is_current)
