from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand, CommandError

from api.models import CvDocument


class Command(BaseCommand):
    help = "Import a PDF file as the current CV document."

    def add_arguments(self, parser):
        parser.add_argument(
            "path",
            type=str,
            help="Path to the CV PDF file.",
        )

    def handle(self, *args, **options):
        source = Path(options["path"]).expanduser().resolve()
        if not source.is_file():
            raise CommandError(f"File not found: {source}")
        if source.suffix.lower() != ".pdf":
            raise CommandError("Only .pdf files are supported.")

        CvDocument.objects.filter(is_current=True).update(is_current=False)
        with source.open("rb") as handle:
            doc = CvDocument(is_current=True)
            doc.file.save(source.name, File(handle), save=True)

        self.stdout.write(
            self.style.SUCCESS(f"Current CV set from {source.name} (id={doc.pk}).")
        )