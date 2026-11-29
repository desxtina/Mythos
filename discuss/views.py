from __future__ import annotations

from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.http import JsonResponse, Http404
from django.views.decorators.http import require_http_methods

from django.db.models import Q, Count
from django.utils.text import Truncator
import traceback

from .models import Thread, Post


def _serialize_post(p: Post) -> dict:
    author = getattr(p, "author", None)
    profile = getattr(author, "profile", None) if author else None

    return {
        "id": p.id,
        "main": bool(p.main),
        "parent_id": p.parent_id,
        "body": p.body,
        "is_deleted": bool(p.is_deleted),
        "created_at": p.created_at.isoformat(),
        "author": {
            "id": getattr(author, "id", None),
            "username": getattr(author, "username", "") or getattr(author, "email", "") or "user",
            "profile_color": getattr(profile, "profile_color", None),
            "role": getattr(profile, "role", "user"),
        },
    }



@require_http_methods(["GET"])
def thread_detail_api(request, thread_id: int):
    thread = Thread.objects.filter(id=thread_id, is_deleted=False).first()
    if not thread:
        raise Http404("Thread not found")

    main_post = (
        Post.objects.filter(thread_id=thread.id, main=True, is_deleted=False)
        .select_related("author")
        .first()
    )

    # one main post per thread. If missing, return a clean payload.
    if not main_post:
        return JsonResponse(
            {
                "thread": {
                    "id": thread.id,
                    "thread_type": thread.thread_type,
                    "mythology_id": thread.mythology_id,
                    "article_id": thread.article_id,
                    "created_at": thread.created_at.isoformat(),
                },
                "main_post": None,
                "replies": [],
            }
        )

    order = request.GET.get("order", "asc")
    if order not in ("asc", "desc"):
        order = "asc"

    # Replies = non-main posts. MVP: show only direct replies to main.
    replies_qs = (
        Post.objects.filter(thread=thread, main=False, is_deleted=False, parent_id=main_post.id)
        .select_related("author")
        .order_by("created_at" if order == "asc" else "-created_at")
    )

    return JsonResponse(
        {
            "thread": {
                "id": thread.id,
                "thread_type": thread.thread_type,
                "mythology_id": thread.mythology_id,
                "article_id": thread.article_id,
                "created_at": thread.created_at.isoformat(),
            },
            "main_post": _serialize_post(main_post),
            "replies": [_serialize_post(p) for p in replies_qs],
        }
    )


@login_required
@require_http_methods(["POST"])
def create_reply_api(request, thread_id: int):
    thread = Thread.objects.filter(id=thread_id, is_deleted=False).first()
    if not thread:
        raise Http404("Thread not found")

    main_post = Post.objects.filter(thread=thread, main=True, is_deleted=False).first()
    if not main_post:
        return JsonResponse({"error": "Main post does not exist for this thread."}, status=400)

    body = (request.POST.get("body") or "").strip()
    if not body:
        return JsonResponse({"error": "Body cannot be empty."}, status=400)

    # Enforce “reply only to main post”
    with transaction.atomic():
        p = Post.objects.create(
            thread=thread,
            main=False,
            author=request.user,
            parent=main_post,
            body=body,
        )

    return JsonResponse({"ok": True, "post": _serialize_post(p)})


@require_http_methods(["GET"])
def article_threads_api(request, article_id: int):
    try:
        print(f"DEBUG: article_threads_api called with article_id={article_id}")
        
        # Check if article exists
        from content.models import Article
        article = Article.objects.filter(id=article_id).first()
        if not article:
            return JsonResponse({"error": f"Article with id {article_id} not found"}, status=404)
        
        # Get threads for this article
        threads = Thread.objects.filter(
            article_id=article_id,
            is_deleted=False
        )
        
        order = request.GET.get('order', 'desc')
        
        if order == 'desc':
            threads = threads.order_by('-created_at')
        else:
            threads = threads.order_by('created_at')
        
        print(f"DEBUG: Found {threads.count()} threads")
        
        # Process each thread one by one (no list comprehension issues)
        thread_data = []
        for thread in threads:
            # Count replies for THIS thread
            reply_count = Post.objects.filter(
                thread=thread,  # This is the current thread from the loop
                main=False,
                is_deleted=False
            ).count()
            
            # Get main post for THIS thread
            main_post = Post.objects.filter(
                thread=thread, 
                main=True, 
                is_deleted=False
            ).first()
            
            preview = ""
            if main_post:
                # Get first 20 words
                from django.utils.text import Truncator
                preview = Truncator(main_post.body).words(20, truncate='...')
            
            thread_data.append({
                'id': thread.id,
                'preview': preview,
                'title': thread.title or '',
                'reply_count': reply_count,
                'created_at': thread.created_at.isoformat(),
                'thread_type': thread.thread_type,
            })
        
        print(f"DEBUG: Returning {len(thread_data)} threads")
        return JsonResponse({'threads': thread_data})
        
    except Exception as e:
        print(f"ERROR in article_threads_api: {str(e)}")
        import traceback
        print(traceback.format_exc())
        return JsonResponse({
            'error': str(e),
            'traceback': traceback.format_exc()
        }, status=500)


# discuss/views.py
@login_required
@require_http_methods(["POST"])
def create_thread_api(request):
    """Create a new thread for an article (now supports multiple threads)"""
    try:
        import json
        
        # Parse request data
        if request.content_type == 'application/json':
            data = json.loads(request.body)
        else:
            data = request.POST.dict()
        
        article_id = data.get('article_id')
        mythology_id = data.get('mythology_id')
        thread_type = data.get('thread_type', 'article')
        body = data.get('body', '').strip()
        title = data.get('title', '').strip()  # New: thread title
        
        # Validate
        if not article_id:
            return JsonResponse({'error': 'article_id is required'}, status=400)
        if not body:
            return JsonResponse({'error': 'Thread body is required'}, status=400)
        
        # Convert article_id
        try:
            article_id = int(article_id)
        except (ValueError, TypeError):
            return JsonResponse({'error': 'article_id must be a number'}, status=400)
        
        # Verify article exists
        from content.models import Article
        try:
            mythology = Article.objects.values('mythology_id').get(id=article_id)
        except Article.DoesNotExist:
            return JsonResponse({'error': f'Article with id {article_id} does not exist'}, status=404)
        
        # Generate title from body if not provided
        if not title and body:
            title = body[:50] + ('...' if len(body) > 50 else '')
        
        # Create thread and main post
        from django.db import transaction
        
        with transaction.atomic():
            # Create thread
            thread = Thread.objects.create(
                article_id=article_id,
                mythology_id=mythology['mythology_id'],
                thread_type=thread_type,
                title=title
            )
            
            # Create main post
            main_post = Post.objects.create(
                thread=thread,
                author=request.user,
                main=True,
                body=body,
                parent=None,
                is_deleted=False
            )
        
        return JsonResponse({
            'id': thread.id,
            'success': True,
            'message': 'Thread created successfully',
            'article_id': thread.article_id,
            'thread_type': thread.thread_type,
            'title': thread.title,
            'main_post_id': main_post.id
        })
        
    except Exception as e:
        print(f"ERROR in create_thread_api: {str(e)}")
        import traceback
        print(traceback.format_exc())
        return JsonResponse({'error': str(e)}, status=500)
    

@require_http_methods(["GET"])
def test_endpoint(request):
    return JsonResponse({"message": "Discuss endpoint works!"})
