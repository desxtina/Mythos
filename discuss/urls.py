from django.urls import path
from . import views

urlpatterns = [
    path("threads/<int:thread_id>/", views.thread_detail_api, name="thread_detail_api"),
    path("threads/<int:thread_id>/reply/", views.create_reply_api, name="create_reply_api"),
    path("article/<int:article_id>/threads/", views.article_threads_api, name="article_threads_api"),
    path("threads/create/", views.create_thread_api, name="create_thread_api"),
    path("test/", views.test_endpoint, name="test"),
]
