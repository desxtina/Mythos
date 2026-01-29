from django.http import JsonResponse, Http404
from django.views.decorators.http import require_GET
from taggit.models import Tag

from .models import Mythology, Category, Article


def _category_path(category: Category) -> str:
    """
    Builds a slash-separated path like: olympians/zeus
    by walking parent pointers up to the root.
    """
    parts = []
    cur = category
    while cur is not None:
        parts.append(cur.slug)
        cur = getattr(cur, "parent", None)
    return "/".join(reversed(parts))


def _get_category_by_path(mythology: Mythology, cat_path: str) -> Category:
    """
    Resolve a nested category path (a/b/c) by walking:
    root -> child -> grandchild.
    """
    slugs = [s for s in cat_path.split("/") if s]
    if not slugs:
        raise Http404("Category path is empty")

    parent = None
    current = None
    for slug in slugs:
        qs = Category.objects.filter(mythology=mythology, slug=slug)
        # If your model uses a different relation name than "parent",
        # change the next line accordingly.
        if parent is None:
            qs = qs.filter(parent__isnull=True)
        else:
            qs = qs.filter(parent=parent)

        current = qs.first()
        if not current:
            raise Http404(f"Category not found: {slug}")
        parent = current

    return current


@require_GET
def mythologies_list(request):
    items = Mythology.objects.all().order_by("name")
    results = []
    for m in items:
        results.append(
            {
                "slug": m.slug,
                "name": getattr(m, "name", str(m)),
                "description": getattr(m, "description", "") or "",
            }
        )
    return JsonResponse({"results": results})


@require_GET
def mythology_detail(request, myth_slug: str):
    m = Mythology.objects.filter(slug=myth_slug).first()
    if not m:
        raise Http404("Mythology not found")

    # Top-level categories: parent is null (common pattern)
    top_qs = Category.objects.filter(mythology=m, parent__isnull=True).order_by("name")

    top_categories = []
    for c in top_qs:
        top_categories.append(
            {
                "path": _category_path(c),
                "slug": c.slug,
                "name": getattr(c, "name", str(c)),
                "description": getattr(c, "description", "") or "",
            }
        )

    payload = {
        "slug": m.slug,
        "name": getattr(m, "name", str(m)),
        "description": getattr(m, "description", "") or "",
        "top_categories": top_categories,
    }
    return JsonResponse(payload)


@require_GET
def category_browse(request, myth_slug: str, cat_path: str):
    m = Mythology.objects.filter(slug=myth_slug).first()
    if not m:
        raise Http404("Mythology not found")

    cat = _get_category_by_path(m, cat_path)

    # children categories
    children_qs = Category.objects.filter(mythology=m, parent=cat).order_by("name")
    children = []
    for c in children_qs:
        children.append(
            {
                "path": _category_path(c),
                "slug": c.slug,
                "name": getattr(c, "name", str(c)),
                "description": getattr(c, "description", "") or "",
            }
        )

    # articles in this category
    articles_qs = Article.objects.filter(mythology=m, category=cat).order_by("title")
    articles = []
    for a in articles_qs:
        articles.append(
            {
                "slug": a.slug,
                "title": getattr(a, "title", str(a)),
            }
        )

    payload = {
        "path": _category_path(cat),
        "slug": cat.slug,
        "name": getattr(cat, "name", str(cat)),
        "description": getattr(cat, "description", "") or "",
        "children": children,
        "articles": articles,
    }
    return JsonResponse(payload)


def _safe_list(value):
    if value is None:
        return []
    if isinstance(value, list):
        return value
    return [value]

@require_GET
def article_detail(request, myth_slug: str, article_slug: str):
    m = Mythology.objects.filter(slug=myth_slug).first()
    if not m:
        raise Http404("Mythology not found")

    a = Article.objects.filter(mythology=m, slug=article_slug).select_related("category").first()
    if not a:
        raise Http404("Article not found")

    category = getattr(a, "category", None)
    payload = {
        "id": a.id,
        "title": getattr(a, "title", ""),
        "slug": getattr(a, "slug", article_slug),
        "article_type": getattr(a, "article_type", "standard"),
        "mythology": {
            "name": getattr(a.mythology, "name", ""),
            "slug": getattr(a.mythology, "slug", myth_slug),
        },
        "body_markdown": getattr(a, "body_markdown", "") or "",
        "infobox": getattr(a, "infobox", None) or {},
        "category_path": _category_path(category) if category else None,
    }
    return JsonResponse(payload, json_dumps_params={"ensure_ascii": False})
