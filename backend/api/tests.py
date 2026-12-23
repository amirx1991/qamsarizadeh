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
