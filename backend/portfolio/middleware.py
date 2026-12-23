from django.conf import settings


class AllowMediaEmbeddingMiddleware:
    """Allow portfolio frontend to embed CV PDFs served from /media/."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        media_prefix = "/" + settings.MEDIA_URL.lstrip("/")
        if request.path.startswith(media_prefix):
            response.headers.pop("X-Frame-Options", None)
            ancestors = " ".join(
                f"{origin}"
                for origin in getattr(settings, "CORS_ALLOWED_ORIGINS", [])
            )
            if ancestors:
                response.headers["Content-Security-Policy"] = (
                    f"frame-ancestors 'self' {ancestors}"
                )
        return response