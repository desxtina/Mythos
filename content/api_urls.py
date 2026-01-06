from django.urls import path
from . import api_views

urlpatterns = [
    path("mythologies/", api_views.mythologies_list, name="api_mythologies_list"),
    path("mythologies/<slug:myth_slug>/", api_views.mythology_detail, name="api_mythology_detail"),
    path(
        "mythologies/<slug:myth_slug>/categories/<path:cat_path>/",
        api_views.category_browse,
        name="api_category_browse",
    ),
    path(
        "mythologies/<slug:myth_slug>/articles/<slug:article_slug>/",
        api_views.article_detail,
        name="api_article_detail",
    ),
]
