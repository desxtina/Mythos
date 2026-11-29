from __future__ import annotations

from django.conf import settings
from django.db import models
from django.utils.text import slugify
from taggit.managers import TaggableManager
from ckeditor_uploader.fields import RichTextUploadingField


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Mythology(TimeStampedModel):
    name = models.CharField(max_length=200, unique=True)
    slug = models.SlugField(max_length=220, unique=True, blank=True)

    description = models.TextField(blank=True)

    is_deleted = models.BooleanField(default=False)

    class Meta:
        verbose_name_plural = "mythologies"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class Category(TimeStampedModel):
    mythology = models.ForeignKey(Mythology, on_delete=models.PROTECT, related_name="categories")
    parent = models.ForeignKey(
        "self",
        on_delete=models.PROTECT,
        related_name="children",
        null=True,
        blank=True,
    )

    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, blank=True)

    is_deleted = models.BooleanField(default=False)

    class Meta:
        unique_together = [("mythology", "parent", "slug")]
        verbose_name_plural = "categories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        if self.parent:
            return f"{self.parent} / {self.name}"
        return f"{self.mythology} / {self.name}"


class Article(TimeStampedModel):
    ARTICLE_TYPES = [
        ("standard", "Standard"),
        ("character", "Character"),
        ("location", "Location"),
        ("artifact", "Artifact"),
        ("event", "Event"),
    ]

    mythology = models.ForeignKey(Mythology, on_delete=models.PROTECT, related_name="articles")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="articles")

    title = models.CharField(max_length=250)
    slug = models.SlugField(max_length=260, blank=True)

    article_type = models.CharField(max_length=30, choices=ARTICLE_TYPES, default="standard")

    body_md = RichTextUploadingField(blank=True, null=True)

    # MVP infobox: JSON for flexible fields (later can become structured)
    infobox = models.JSONField(default=dict, blank=True)

    # MVP sources/citations: store as JSON list (later can be relational)
    sources = models.JSONField(default=list, blank=True)

    tags = TaggableManager(blank=True)

    is_locked = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False)

    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = [("mythology", "slug")]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.category} / {self.title}"


class ArticleEditLog(TimeStampedModel):
    """
    Simplified MVP edit log: who edited, what changed (short summary), and snapshot of markdown.
    """
    article = models.ForeignKey(Article, on_delete=models.CASCADE, related_name="edit_logs")
    editor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    summary = models.CharField(max_length=280, blank=True)

    # Snapshot for history
    body_md_snapshot = models.TextField()
    infobox_snapshot = models.JSONField(default=dict, blank=True)
    sources_snapshot = models.JSONField(default=list, blank=True)

    def __str__(self) -> str:
        return f"Edit {self.id} on {self.article_id} by {self.editor_id}"
