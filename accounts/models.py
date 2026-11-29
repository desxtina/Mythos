from __future__ import annotations

from django.conf import settings
from django.db import models
from colorfield.fields import ColorField
from django.contrib.auth.hashers import make_password, check_password


class Profile(models.Model):
    ROLE_CHOICES = [
        ("admin", "Admin"),
        ("editor", "Editor"),
        ("mod", "Content Moderator"),
        ("user", "User"),
    ]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="user")
    profile_color = ColorField()

    def __str__(self) -> str:
        return f"{self.user_id} ({self.role})"
    
