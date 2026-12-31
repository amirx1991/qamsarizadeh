from django.db import connection
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Certification,
    CvDocument,
    FeaturedProject,
    GitHubRepository,
    JourneyEntry,
    SiteProfile,
)
from .serializers import (
    CertificationSerializer,
    CvDocumentSerializer,
    FeaturedProjectSerializer,
    GitHubRepositorySerializer,
    JourneyEntrySerializer,
    SiteProfileSerializer,
)


class HealthView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
            db_status = "ok"
        except Exception:
            return Response(
                {"status": "error", "service": "cv-backend", "database": "unreachable"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response(
            {"status": "ok", "service": "cv-backend", "database": db_status},
            status=status.HTTP_200_OK,
        )


class ProfileView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        profile = SiteProfile.load()
        serializer = SiteProfileSerializer(profile, context={"request": request})
        return Response(serializer.data)


class JourneyView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        profile = SiteProfile.load()
        qs = JourneyEntry.objects.filter(profile=profile)
        serializer = JourneyEntrySerializer(qs, many=True)
        return Response(serializer.data)


class ProjectsView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        profile = SiteProfile.load()
        featured = FeaturedProject.objects.filter(profile=profile)
        serializer = FeaturedProjectSerializer(featured, many=True)
        return Response({"featured": serializer.data})


class GitHubView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        qs = GitHubRepository.public_queryset()
        serializer = GitHubRepositorySerializer(qs, many=True)
        return Response(serializer.data)


class CertificationsView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        profile = SiteProfile.load()
        qs = Certification.objects.filter(profile=profile)
        serializer = CertificationSerializer(qs, many=True)
        return Response(serializer.data)


class CvView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        doc = CvDocument.objects.filter(is_current=True).first()
        if not doc:
            return Response(
                {"detail": "No CV uploaded yet."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = CvDocumentSerializer(doc, context={"request": request})
        return Response(serializer.data)
