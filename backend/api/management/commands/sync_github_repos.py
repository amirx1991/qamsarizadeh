from django.conf import settings
from django.core.management.base import BaseCommand
from django.utils import timezone
import requests

from api.models import GitHubRepository


class Command(BaseCommand):
    help = "Sync public GitHub repositories for the configured user."

    def add_arguments(self, parser):
        parser.add_argument(
            "--username",
            default=settings.GITHUB_USERNAME,
            help="GitHub username (default: GITHUB_USERNAME env or amirx1991).",
        )

    def handle(self, *args, **options):
        username = options["username"]
        headers = {"Accept": "application/vnd.github+json"}
        token = settings.GITHUB_TOKEN
        if token:
            headers["Authorization"] = f"Bearer {token}"

        url = f"https://api.github.com/users/{username}/repos"
        params = {"per_page": 100, "sort": "updated", "type": "owner"}
        synced = 0

        while url:
            response = requests.get(url, headers=headers, params=params, timeout=60)
            if response.status_code != 200:
                self.stderr.write(
                    self.style.ERROR(
                        f"GitHub API error {response.status_code}: {response.text[:500]}"
                    )
                )
                return
            params = None
            repos = response.json()
            for repo in repos:
                if repo.get("private"):
                    continue
                GitHubRepository.objects.update_or_create(
                    github_id=repo["id"],
                    defaults={
                        "name": repo["name"],
                        "full_name": repo["full_name"],
                        "description": repo.get("description") or "",
                        "html_url": repo["html_url"],
                        "language": repo.get("language") or "",
                        "stargazers_count": repo.get("stargazers_count") or 0,
                        "fork": bool(repo.get("fork")),
                        "archived": bool(repo.get("archived")),
                        "last_synced": timezone.now(),
                    },
                )
                synced += 1

            link = response.headers.get("Link", "")
            url = None
            for part in link.split(","):
                if 'rel="next"' in part:
                    url = part.split(";")[0].strip().strip("<>")
                    break

        self.stdout.write(self.style.SUCCESS(f"Synced {synced} repositories for @{username}."))