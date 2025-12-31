from django.contrib import admin
from .models import Thread, Post


@admin.register(Thread)
class ThreadAdmin(admin.ModelAdmin):
    list_display = ("thread_type", "mythology", "article", "created_at")
    list_filter = ("thread_type",)


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ("thread", "author", "parent", "is_deleted", "created_at")
    list_filter = ("is_deleted", "created_at")
    search_fields = ("body", "author__username")
