from __future__ import annotations

from django.conf import settings
from django.db import models


class Thread(models.Model):
    """
    One thread per Mythology and one thread per Article (MVP).
    """
    THREAD_TYPES = [
        ("mythology", "Mythology"),
        ("article", "Article"),
    ]

    thread_type = models.CharField(max_length=20, choices=THREAD_TYPES)
    mythology = models.ForeignKey("content.Mythology", on_delete=models.CASCADE, null=True, blank=True)
    article = models.ForeignKey("content.Article", on_delete=models.CASCADE, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["mythology"], condition=models.Q(thread_type="mythology"), name="uniq_myth_thread"),
            models.UniqueConstraint(fields=["article"], condition=models.Q(thread_type="article"), name="uniq_article_thread"),
        ]

    def __str__(self) -> str:
        if self.thread_type == "mythology":
            return f"Mythology thread: {self.mythology_id}"
        return f"Article thread: {self.article_id}"


class Post(models.Model):
    """
    Nested comments: parent points to another Post.
    Newest-first sorting can be done in queries.
    """
    thread = models.ForeignKey(Thread, on_delete=models.CASCADE, related_name="posts")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)

    parent = models.ForeignKey("self", on_delete=models.CASCADE, null=True, blank=True, related_name="replies")

    body = models.TextField()

    is_deleted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Post {self.id} in Thread {self.thread_id}"
