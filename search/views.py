# search/views.py
from django.http import JsonResponse
from django.db.models import Q
from django.contrib.auth.decorators import login_required
from content.models import Mythology, Category, Article
from discuss.models import Thread

def search_api(request):
    query = request.GET.get('q', '').strip()
    mode = request.GET.get('mode', 'local')  # 'global' or 'local'
    
    myth_slug = request.GET.get('myth_slug')
    cat_path = request.GET.get('cat_path')
    article_slug = request.GET.get('article_slug')

    if len(query) < 2:
        return JsonResponse({'results': []})

    results = []

    # --- HELPER: Appender function to standardize result format ---
    def add_res(obj, type_name, title, link_data):
        results.append({
            'id': obj.id,
            'type': type_name,
            'title': title,
            'data': link_data
        })

    # --- Global Search ---
    if mode == 'global':
        # 1. Mythologies
        myths = Mythology.objects.filter(
            name__icontains=query,
            is_deleted=False
        )[:3]
        for m in myths:
            add_res(m, 'mythology', m.name, {'myth_slug': m.slug})

        # 2. Categories (All)
        cats = Category.objects.filter(
            name__icontains=query,
            is_deleted=False
        )[:3]
        for c in cats:
            # Build category path
            cat_path_list = []
            current = c
            while current:
                cat_path_list.insert(0, current.slug)
                current = current.parent
            cat_path_str = '/'.join(cat_path_list)
            
            add_res(c, 'category', str(c), {  
                'myth_slug': c.mythology.slug, 
                'cat_path': cat_path_str
            })

        # 3. Articles (All)
        arts = Article.objects.filter(
            title__icontains=query,
            is_deleted=False
        )[:5]
        for a in arts:
            add_res(a, 'article', a.title, {
                'myth_slug': a.mythology.slug, 
                'article_slug': a.slug
            })

    # --- Local Search ---
    else:
        # Mythology Detail (Search cats, subcats, articles within this myth)
        if myth_slug and not cat_path and not article_slug:
            try:
                current_myth = Mythology.objects.get(slug=myth_slug, is_deleted=False)
                
                cats = Category.objects.filter(
                    mythology=current_myth, 
                    name__icontains=query,
                    is_deleted=False
                )[:4]
                for c in cats:
                    cat_path_list = []
                    current = c
                    while current:
                        cat_path_list.insert(0, current.slug)
                        current = current.parent
                    cat_path_str = '/'.join(cat_path_list)
                    
                    add_res(c, 'category', str(c), {
                        'myth_slug': myth_slug, 
                        'cat_path': cat_path_str
                    })

                arts = Article.objects.filter(
                    mythology=current_myth, 
                    title__icontains=query,
                    is_deleted=False
                )[:4]
                for a in arts:
                    add_res(a, 'article', a.title, {
                        'myth_slug': myth_slug, 
                        'article_slug': a.slug
                    })
                    
            except Mythology.DoesNotExist:
                pass

        # Category Browse (Search subcats, articles within this category/branch)
        elif myth_slug and cat_path:
            try:
                current_myth = Mythology.objects.get(slug=myth_slug, is_deleted=False)
                
                cat_slugs = cat_path.split('/')
                current_cat = None
                
                for slug in cat_slugs:
                    if current_cat is None:
                        current_cat = Category.objects.get(
                            mythology=current_myth,
                            parent__isnull=True,
                            slug=slug,
                            is_deleted=False
                        )
                    else:
                        current_cat = Category.objects.get(
                            mythology=current_myth,
                            parent=current_cat,
                            slug=slug,
                            is_deleted=False
                        )
                
                if current_cat:
                    subcats = Category.objects.filter(
                        mythology=current_myth,
                        parent=current_cat,
                        name__icontains=query,
                        is_deleted=False
                    )[:4]
                    
                    for c in subcats:
                        cat_path_list = []
                        temp = c
                        while temp:
                            cat_path_list.insert(0, temp.slug)
                            temp = temp.parent
                        cat_path_str = '/'.join(cat_path_list)
                        
                        add_res(c, 'category', str(c), {
                            'myth_slug': myth_slug, 
                            'cat_path': cat_path_str
                        })

                    def get_descendant_categories(category):
                        descendants = []
                        children = Category.objects.filter(parent=category, is_deleted=False)
                        for child in children:
                            descendants.append(child)
                            descendants.extend(get_descendant_categories(child))
                        return descendants
                    
                    all_cats_in_branch = [current_cat] + get_descendant_categories(current_cat)
                    
                    arts = Article.objects.filter(
                        category__in=all_cats_in_branch,
                        title__icontains=query,
                        is_deleted=False
                    )[:4]
                    
                    for a in arts:
                        add_res(a, 'article', a.title, {
                            'myth_slug': myth_slug, 
                            'article_slug': a.slug
                        })
                        
            except (Mythology.DoesNotExist, Category.DoesNotExist):
                pass

        # Article Detail (Search Threads and other articles)
        elif myth_slug and article_slug:
            try:
                current_myth = Mythology.objects.get(slug=myth_slug, is_deleted=False)
                current_article = Article.objects.get(
                    mythology=current_myth,
                    slug=article_slug,
                    is_deleted=False
                )
                
                # If logged in, search threads linked to this article
                if request.user.is_authenticated:
                    threads = Thread.objects.filter(
                        article=current_article,
                        title__icontains=query,
                        is_deleted=False
                    )[:5]
                    for t in threads:
                        add_res(t, 'thread', f"Discussion: {t.title}", {
                            'myth_slug': myth_slug,
                            'article_slug': article_slug,
                            'thread_id': t.id
                        })
                
                # Search other articles in the same mythology
                arts = Article.objects.filter(
                    mythology=current_myth,
                    title__icontains=query,
                    is_deleted=False
                ).exclude(id=current_article.id)[:5]
                
                for a in arts:
                    add_res(a, 'article', a.title, {
                        'myth_slug': myth_slug, 
                        'article_slug': a.slug
                    })
                    
            except (Mythology.DoesNotExist, Article.DoesNotExist):
                pass

        # Home / Global Fallback (no specific context)
        else:
            # Limited to non-deleted items
            myths = Mythology.objects.filter(
                name__icontains=query,
                is_deleted=False
            )[:3]
            for m in myths:
                add_res(m, 'mythology', m.name, {'myth_slug': m.slug})

            cats = Category.objects.filter(
                name__icontains=query,
                is_deleted=False
            )[:3]
            for c in cats:
                cat_path_list = []
                current = c
                while current:
                    cat_path_list.insert(0, current.slug)
                    current = current.parent
                cat_path_str = '/'.join(cat_path_list)
                
                add_res(c, 'category', str(c), {
                    'myth_slug': c.mythology.slug, 
                    'cat_path': cat_path_str
                })

            arts = Article.objects.filter(
                title__icontains=query,
                is_deleted=False
            )[:5]
            for a in arts:
                add_res(a, 'article', a.title, {
                    'myth_slug': a.mythology.slug, 
                    'article_slug': a.slug
                })

    return JsonResponse({'results': results})