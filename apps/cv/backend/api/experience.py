"""Years of experience tick up each Shamsi (Jalali) year — not Gregorian Jan 1."""

import re
from datetime import date

from django.conf import settings
from django.utils import timezone


def gregorian_to_jalali(gy: int, gm: int, gd: int) -> tuple[int, int, int]:
    """Convert a Gregorian date to Jalali (year, month, day)."""
    g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
    gy2 = gy + 1 if gm > 2 else gy
    days = (
        355666
        + 365 * gy
        + (gy2 + 3) // 4
        - (gy2 + 99) // 100
        + (gy2 + 399) // 400
        + gd
        + g_d_m[gm - 1]
    )
    jy = -1595 + 33 * (days // 12053)
    days %= 12053
    jy += 4 * (days // 1461)
    days %= 1461
    if days > 365:
        jy += (days - 1) // 365
        days = (days - 1) % 365
    if days < 186:
        jm = 1 + days // 31
        jd = 1 + days % 31
    else:
        jm = 7 + (days - 186) // 30
        jd = 1 + (days - 186) % 30
    return jy, jm, jd


def current_jalali_year(on_date: date | None = None) -> int:
    if on_date is None:
        on_date = timezone.localdate()
    jy, _, _ = gregorian_to_jalali(on_date.year, on_date.month, on_date.day)
    return jy


def years_of_experience(on_date: date | None = None) -> int:
    """
    Base years during anchor Shamsi year; +1 each new Shamsi year after that.
    Default: 11 years in 1405 → 12 in 1406, etc.
    """
    base = int(getattr(settings, "EXPERIENCE_BASE_YEARS", 11))
    anchor = int(getattr(settings, "EXPERIENCE_ANCHOR_JALALI_YEAR", 1405))
    jalali_year = current_jalali_year(on_date)
    return max(base, base + (jalali_year - anchor))


def tagline_with_years(tagline: str, years: int) -> str:
    if not tagline:
        return f"{years}+ years"
    updated, count = re.subn(
        r"\d+\+?\s*years",
        f"{years}+ years",
        tagline,
        count=1,
        flags=re.IGNORECASE,
    )
    return updated if count else f"{years}+ years · {tagline}"