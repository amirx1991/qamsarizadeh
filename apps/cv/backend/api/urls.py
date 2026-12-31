from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.HealthView.as_view(), name="api-health"),
    path("profile/", views.ProfileView.as_view(), name="api-profile"),
    path("journey/", views.JourneyView.as_view(), name="api-journey"),
    path("projects/", views.ProjectsView.as_view(), name="api-projects"),
    path("certifications/", views.CertificationsView.as_view(), name="api-certifications"),
    path("github/", views.GitHubView.as_view(), name="api-github"),
    path("cv/", views.CvView.as_view(), name="api-cv"),
]
