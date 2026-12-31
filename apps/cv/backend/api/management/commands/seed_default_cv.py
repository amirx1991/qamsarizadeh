from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand

from api.models import CvDocument


class Command(BaseCommand):
    help = "Register the bundled CV if no current CV exists yet."

    def handle(self, *args, **options):
        if CvDocument.objects.filter(is_current=True).exists():
            self.stdout.write("A current CV already exists; leaving it unchanged.")
            return

        relative_path = Path("cv/qamsari-cv.pdf")
        if not (Path(settings.MEDIA_ROOT) / relative_path).is_file():
            self.stderr.write(
                self.style.WARNING(
                    f"Bundled CV not found at {Path(settings.MEDIA_ROOT) / relative_path}."
                )
            )
            return

        document = CvDocument(file=relative_path.as_posix(), is_current=True)
        document.save()
        self.stdout.write(self.style.SUCCESS("Bundled CV registered as current."))
