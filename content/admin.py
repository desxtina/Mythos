from django.contrib import admin
from .models import Mythology, Category, Article, ArticleEditLog


@admin.register(Mythology)
class MythologyAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_deleted", "created_at")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "mythology", "parent", "slug", "is_deleted", "created_at")
    list_filter = ("mythology", "is_deleted")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ("title", "mythology", "category", "article_type", "is_locked", "is_deleted", "published_at", "updated_at")
    list_filter = ("mythology", "article_type", "is_locked", "is_deleted")
    search_fields = ("title", "slug", "body_md")
    prepopulated_fields = {"slug": ("title",)}
    autocomplete_fields = ("category", "mythology")
    filter_horizontal = ()  # taggit is handled automatically


@admin.register(ArticleEditLog)
class ArticleEditLogAdmin(admin.ModelAdmin):
    list_display = ("article", "editor", "summary", "created_at")
    search_fields = ("article__title", "editor__username", "summary")
    list_filter = ("created_at",)
