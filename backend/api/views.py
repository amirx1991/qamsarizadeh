from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    CvDocument,
    FeaturedProject,
    GitHubRepository,
    JourneyEntry,
    SiteProfile,
)
from .serializers import (
    CvDocumentSerializer,
    FeaturedProjectSerializer,
    GitHubRepositorySerializer,
    JourneyEntrySerializer,
    SiteProfileSerializer,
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