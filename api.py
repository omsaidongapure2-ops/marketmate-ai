import json
import math
import re
import sqlite3

from flask import Blueprint, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash

from backend.ai import generate
from backend.database import get_db


api = Blueprint("api", __name__, url_prefix="/api")
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def fail(message, status=400):
    return jsonify({"error": message}), status


def current_user_id():
    return session.get("user_id")


def required_text(data, key, label, maximum=1000):
    value = data.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{label} is required.")
    value = value.strip()
    if len(value) > maximum:
        raise ValueError(f"{label} must be {maximum} characters or fewer.")
    return value


@api.get("/auth/me")
def me():
    user_id = current_user_id()
    if not user_id:
        return jsonify({"user": None})
    with get_db() as db:
        user = db.execute("SELECT id, name, email FROM users WHERE id = ?", (user_id,)).fetchone()
    if not user:
        session.clear()
        return jsonify({"user": None})
    return jsonify({"user": dict(user)})


@api.post("/auth/register")
def register():
    data = request.get_json(silent=True) or {}
    try:
        name = required_text(data, "name", "Name", 100)
        email = required_text(data, "email", "Email", 254).lower()
        password = required_text(data, "password", "Password", 128)
        if not EMAIL_PATTERN.match(email):
            return fail("Enter a valid email address.")
        if len(password) < 8:
            return fail("Password must be at least 8 characters.")
        with get_db() as db:
            cursor = db.execute(
                "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                (name, email, generate_password_hash(password)),
            )
            user_id = cursor.lastrowid
            db.execute("INSERT INTO businesses (user_id) VALUES (?)", (user_id,))
    except ValueError as error:
        return fail(str(error))
    except sqlite3.IntegrityError:
        return fail("An account with that email already exists.", 409)
    session.clear()
    session["user_id"] = user_id
    return jsonify({"user": {"id": user_id, "name": name, "email": email}}), 201


@api.post("/auth/login")
def login():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")
    if not email or not isinstance(password, str):
        return fail("Email and password are required.")
    with get_db() as db:
        user = db.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not user or not check_password_hash(user["password_hash"], password):
        return fail("That email and password combination was not found.", 401)
    session.clear()
    session["user_id"] = user["id"]
    return jsonify({"user": {"id": user["id"], "name": user["name"], "email": user["email"]}})


@api.post("/auth/logout")
def logout():
    session.clear()
    return jsonify({"ok": True})


@api.before_request
def require_authentication():
    if request.endpoint and request.endpoint != "api.me" and request.endpoint not in {
        "api.register", "api.login", "api.logout"
    } and not current_user_id():
        return fail("Please sign in to continue.", 401)
    return None


@api.get("/business")
def get_business():
    with get_db() as db:
        row = db.execute("SELECT * FROM businesses WHERE user_id = ?", (current_user_id(),)).fetchone()
    return jsonify({"business": dict(row) if row else None})


@api.put("/business")
def save_business():
    data = request.get_json(silent=True) or {}
    try:
        name = required_text(data, "name", "Business name", 120)
        fields = {}
        for key, label, maximum in (
            ("category", "Category", 80), ("location", "Location", 160),
            ("contact", "Contact", 160), ("description", "Description", 1000),
            ("audience", "Target audience", 500),
        ):
            value = data.get(key, "")
            if not isinstance(value, str) or len(value) > maximum:
                raise ValueError(f"{label} must be {maximum} characters or fewer.")
            fields[key] = value.strip()
    except ValueError as error:
        return fail(str(error))
    with get_db() as db:
        db.execute("""UPDATE businesses SET name=?, category=?, location=?, contact=?,
            description=?, audience=?, updated_at=CURRENT_TIMESTAMP WHERE user_id=?""",
            (name, fields["category"], fields["location"], fields["contact"],
             fields["description"], fields["audience"], current_user_id()))
        row = db.execute("SELECT * FROM businesses WHERE user_id=?", (current_user_id(),)).fetchone()
    return jsonify({"business": dict(row)})


@api.delete("/business")
def delete_business():
    with get_db() as db:
        db.execute("""UPDATE businesses SET name='', category='', location='', contact='',
            description='', audience='', updated_at=CURRENT_TIMESTAMP WHERE user_id=?""",
            (current_user_id(),))
    return jsonify({"ok": True})


@api.get("/products")
def list_products():
    with get_db() as db:
        rows = db.execute("SELECT * FROM products WHERE user_id=? ORDER BY created_at DESC",
                          (current_user_id(),)).fetchall()
    return jsonify({"products": [dict(row) for row in rows]})


@api.post("/products")
def add_product():
    data = request.get_json(silent=True) or {}
    try:
        name = required_text(data, "name", "Product name", 120)
        description = str(data.get("description", "")).strip()
        if len(description) > 500:
            raise ValueError("Description must be 500 characters or fewer.")
        price = float(data.get("price", 0))
        if not math.isfinite(price) or price < 0 or price > 100000000:
            raise ValueError("Enter a valid non-negative price.")
    except (ValueError, TypeError):
        return fail("Enter a product name and a valid non-negative price.")
    with get_db() as db:
        cursor = db.execute("INSERT INTO products(user_id,name,description,price) VALUES(?,?,?,?)",
                            (current_user_id(), name, description, price))
        row = db.execute("SELECT * FROM products WHERE id=?", (cursor.lastrowid,)).fetchone()
    return jsonify({"product": dict(row)}), 201


@api.delete("/products/<int:product_id>")
def remove_product(product_id):
    with get_db() as db:
        cursor = db.execute("DELETE FROM products WHERE id=? AND user_id=?",
                            (product_id, current_user_id()))
    if not cursor.rowcount:
        return fail("Product not found.", 404)
    return jsonify({"ok": True})


@api.get("/campaigns")
def list_campaigns():
    with get_db() as db:
        rows = db.execute("SELECT * FROM campaigns WHERE user_id=? ORDER BY created_at DESC",
                          (current_user_id(),)).fetchall()
    return jsonify({"campaigns": [dict(row) for row in rows]})


@api.post("/campaigns")
def create_campaign():
    data = request.get_json(silent=True) or {}
    try:
        required = {key: required_text(data, key, label, maximum) for key, label, maximum in (
            ("name", "Campaign name", 120), ("product", "Product or service", 120),
            ("objective", "Objective", 300), ("platform", "Platform", 80),
            ("duration", "Duration", 80), ("strategy", "Strategy", 1500),
            ("outcomes", "Expected outcomes", 1000),
        )}
        budget = float(data.get("budget", 0))
        if not math.isfinite(budget) or budget < 0 or budget > 100000000:
            raise ValueError("Enter a valid non-negative budget.")
    except (ValueError, TypeError) as error:
        return fail(str(error) or "Enter a valid budget.")
    with get_db() as db:
        cursor = db.execute("""INSERT INTO campaigns(user_id,name,product,objective,platform,
            duration,budget,strategy,outcomes) VALUES(?,?,?,?,?,?,?,?,?)""",
            (current_user_id(), required["name"], required["product"], required["objective"],
             required["platform"], required["duration"], budget, required["strategy"], required["outcomes"]))
        row = db.execute("SELECT * FROM campaigns WHERE id=?", (cursor.lastrowid,)).fetchone()
    return jsonify({"campaign": dict(row)}), 201


@api.delete("/campaigns/<int:campaign_id>")
def delete_campaign(campaign_id):
    with get_db() as db:
        cursor = db.execute("DELETE FROM campaigns WHERE id=? AND user_id=?",
                            (campaign_id, current_user_id()))
    if not cursor.rowcount:
        return fail("Campaign not found.", 404)
    return jsonify({"ok": True})


@api.post("/ai/content")
def make_content():
    data = request.get_json(silent=True) or {}
    try:
        product = required_text(data, "product", "Product or service", 120)
        description = required_text(data, "description", "Product description", 600)
        audience = required_text(data, "audience", "Target audience", 300)
        platform = required_text(data, "platform", "Platform", 40)
        tone = required_text(data, "tone", "Tone", 40)
    except ValueError as error:
        return fail(str(error))
    prompt = (
        "Create original, concise marketing content for a small business. "
        "Return JSON with keys caption, hashtags (array of strings), description, call_to_action. "
        f"Product: {product}. Details: {description}. Audience: {audience}. "
        f"Platform: {platform}. Tone: {tone}."
    )
    fallback = {
        "caption": f"Good things are even better when they feel made for you. Meet {product} — {description.rstrip('.')} ✨\n\nMade with {audience} in mind. Your next favourite is just one message away.",
        "hashtags": ["#ShopSmall", "#LocalFinds", "#SmallBusinessLove", f"#{re.sub(r'[^A-Za-z0-9]', '', product.title())}"],
        "description": f"Discover {product}: {description} Thoughtfully chosen for {audience}, and ready to make your day a little better.",
        "call_to_action": "Send us a DM to learn more or place your order today!",
    }
    try:
        result, demo = generate(prompt, fallback)
    except RuntimeError as error:
        return fail(str(error), 502)
    if not isinstance(result, dict) or not all(
        isinstance(result.get(key), str) for key in ("caption", "description", "call_to_action")
    ):
        return fail("The AI provider returned an incomplete response. Please try again.", 502)
    if not isinstance(result.get("hashtags"), list) or not all(
        isinstance(tag, str) for tag in result["hashtags"]
    ):
        return fail("The AI provider returned invalid hashtags. Please try again.", 502)
    with get_db() as db:
        db.execute("""INSERT INTO generated_content(user_id,product,platform,tone,caption,hashtags,
            description,call_to_action) VALUES(?,?,?,?,?,?,?,?)""",
            (current_user_id(), product, platform, tone, result["caption"],
             json.dumps(result["hashtags"]), result["description"], result["call_to_action"]))
    return jsonify({"content": result, "demo": demo})


@api.post("/ai/campaign")
def plan_campaign():
    data = request.get_json(silent=True) or {}
    try:
        product = required_text(data, "product", "Product or service", 120)
        category = required_text(data, "category", "Business category", 80)
        audience = required_text(data, "audience", "Target audience", 300)
        objective = required_text(data, "objective", "Marketing objective", 300)
        budget = float(data.get("budget", 0))
        if not math.isfinite(budget) or budget < 0 or budget > 100000000:
            raise ValueError("Enter a valid non-negative budget.")
    except (ValueError, TypeError) as error:
        return fail(str(error) or "Enter a valid budget.")
    fallback = {
        "name": f"{product} — {objective.title()}",
        "platform": "Instagram + WhatsApp",
        "duration": "14 days",
        "strategy": f"Week 1: share a short product story and a behind-the-scenes post on Instagram. Invite {audience} to reply or save the post. Week 2: follow up with a limited-time offer and a WhatsApp broadcast to opted-in customers. Keep the creative warm, local, and specific to {category}. Suggested budget allocation: 60% boosted posts, 40% offer-led retargeting.",
        "outcomes": "Build local awareness, start more genuine conversations, and learn which offer and creative earn the most replies. Track reach, saves, messages, and redemptions.",
    }
    try:
        result, demo = generate(
            f"Plan an affordable small-business campaign. Return JSON keys name, platform, duration, strategy, outcomes. Product: {product}; category: {category}; audience: {audience}; objective: {objective}; budget: {budget}.",
            fallback,
        )
    except RuntimeError as error:
        return fail(str(error), 502)
    if not isinstance(result, dict) or not all(
        isinstance(result.get(key), str) for key in ("name", "platform", "duration", "strategy", "outcomes")
    ):
        return fail("The AI provider returned an incomplete campaign plan. Please try again.", 502)
    return jsonify({"plan": result, "budget": budget, "product": product,
                    "objective": objective, "demo": demo})


@api.get("/segments")
def segments():
    with get_db() as db:
        business = db.execute("SELECT * FROM businesses WHERE user_id=?", (current_user_id(),)).fetchone()
    location = (business["location"] if business else "") or "your neighbourhood"
    audience = (business["audience"] if business else "") or "local shoppers"
    examples = [
        {"name": "The Neighbourhood Regulars", "age": "25–44", "interests": "Local finds, quality, community", "product_preferences": "Reliable favourites, personal service, local brands", "location": location, "behaviour": "Repeat visits · word-of-mouth", "fit": "High potential", "note": f"Reach {audience} with a personal thank-you and a loyalty perk."},
        {"name": "The Social Scrollers", "age": "18–34", "interests": "New arrivals, creators, visual stories", "product_preferences": "New arrivals, distinctive designs, products with a story", "location": f"{location} + nearby", "behaviour": "Discovers brands on Instagram", "fit": "Growing", "note": "Try short-form video, creator-style product stories, and saveable tips."},
        {"name": "The Thoughtful Gifters", "age": "25–54", "interests": "Seasonal gifts, bundles, convenience", "product_preferences": "Gift-ready sets, seasonal bundles, easy-to-choose favourites", "location": "Across your delivery area", "behaviour": "Shops around moments & occasions", "fit": "Seasonal opportunity", "note": "Show curated bundles and make ordering or pick-up easy."},
        {"name": "The Value Seekers", "age": "21–45", "interests": "Great value, new discoveries", "product_preferences": "Useful bundles, clear-value picks, introductory favourites", "location": location, "behaviour": "Responds to clear, limited-time offers", "fit": "Offer-ready", "note": "Use a simple introductory bundle without discounting your bestsellers."},
    ]
    try:
        result, demo = generate(
            f"Suggest four useful, ethical customer audience segments for a small business. "
            f"Return JSON with a segments array. Every item must have name, age, interests, "
            f"product_preferences, location, behaviour, fit, note (all strings). Business location: {location}; "
            f"existing target audience: {audience}. Example: {json.dumps(examples)}",
            {"segments": examples},
        )
    except RuntimeError as error:
        return fail(str(error), 502)
    segments_result = result.get("segments") if isinstance(result, dict) else None
    if not isinstance(segments_result, list) or not all(
        isinstance(item, dict) and all(
            isinstance(item.get(key), str)
            for key in ("name", "age", "interests", "product_preferences", "location", "behaviour", "fit", "note")
        )
        for item in segments_result
    ):
        return fail("The AI provider returned incomplete audience segments. Please try again.", 502)
    return jsonify({"segments": segments_result, "demo": demo})


@api.get("/offers")
def offers():
    with get_db() as db:
        business = db.execute("SELECT * FROM businesses WHERE user_id=?", (current_user_id(),)).fetchone()
    name = business["name"] if business and business["name"] else "your business"
    examples = [
        {"type": "Loyalty reward", "title": "A little thank-you", "deal": "10% off their next visit", "why": f"A thoughtful repeat-visit nudge helps turn happy first-time customers into {name} regulars.", "fit": "For loyal locals", "icon": "✳"},
        {"type": "Bundle offer", "title": "Better together", "deal": "Save 15% on a curated bundle", "why": "Pair complementary favourites to increase basket value while keeping the saving meaningful.", "fit": "For thoughtful shoppers", "icon": "↗"},
        {"type": "Limited-time", "title": "The midweek pick-me-up", "deal": "Free small add-on with purchase", "why": "A useful, lower-cost extra can spark quieter-day visits without training customers to wait for discounts.", "fit": "For value seekers", "icon": "☀"},
        {"type": "Seasonal moment", "title": "Make the moment yours", "deal": "Gift-ready seasonal set", "why": "A ready-to-gift set meets occasion-driven demand and makes choosing simple for busy shoppers.", "fit": "For thoughtful gifters", "icon": "♡"},
    ]
    category = business["category"] if business else ""
    try:
        result, demo = generate(
            f"Suggest four realistic, ethical, small-business promotions. Avoid guaranteed sales "
            f"claims. Return JSON with an offers array. Each offer must include type, title, deal, "
            f"why, fit, icon, all strings. Include percentage, bundle, value-add and seasonal "
            f"ideas where appropriate. Business: {name}; category: {category}. Examples: "
            f"{json.dumps(examples)}",
            {"offers": examples},
        )
    except RuntimeError as error:
        return fail(str(error), 502)
    offers_result = result.get("offers") if isinstance(result, dict) else None
    if not isinstance(offers_result, list) or not all(
        isinstance(item, dict) and all(
            isinstance(item.get(key), str)
            for key in ("type", "title", "deal", "why", "fit", "icon")
        )
        for item in offers_result
    ):
        return fail("The AI provider returned incomplete offers. Please try again.", 502)
    return jsonify({"offers": offers_result, "demo": demo})


@api.get("/analytics")
def analytics():
    with get_db() as db:
        campaign_count = db.execute("SELECT COUNT(*) AS count FROM campaigns WHERE user_id=?",
                                    (current_user_id(),)).fetchone()["count"]
        campaigns = db.execute("SELECT id,name FROM campaigns WHERE user_id=? ORDER BY created_at DESC LIMIT 4",
                               (current_user_id(),)).fetchall()
    labels = [row["name"] for row in campaigns] or ["Instagram launch", "Weekend special", "Local discovery", "Loyalty hello"]
    return jsonify({
        "simulated": True,
        "campaign_count": campaign_count,
        "reach": 12480, "impressions": 18920, "engagement": 8.4, "clicks": 386, "conversions": 47,
        "trend": {"labels": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
                  "reach": [1240, 1680, 1430, 2190, 1960, 2870, 3180],
                  "engagement": [68, 92, 81, 127, 114, 173, 194]},
        "comparison": {"labels": labels,
                       "reach": [3200, 2750, 3610, 2920][:len(labels)],
                       "conversions": [14, 11, 16, 9][:len(labels)]},
    })


@api.get("/recommendations")
def recommendations():
    with get_db() as db:
        campaigns = db.execute("SELECT COUNT(*) AS count FROM campaigns WHERE user_id=?",
                               (current_user_id(),)).fetchone()["count"]
        business = db.execute("SELECT name,category,audience FROM businesses WHERE user_id=?",
                              (current_user_id(),)).fetchone()
    category = (business["category"] if business else "") or "your business"
    audience = (business["audience"] if business else "") or "nearby customers"
    fallback = [
        {"title": "Give your best post a second life", "tag": "CONTENT", "text": "Turn your most-saved post into a short story or reel. Lead with the benefit, add one customer-friendly detail, then finish with a clear next step.", "action": "Try a short product story"},
        {"title": "Meet your audience when they’re unwinding", "tag": "TIMING", "text": "Test a weekday post between 6–8 pm and a Saturday late-morning post. Compare saves and replies—not just likes—over two weeks.", "action": "Test two posting windows"},
        {"title": "Make local discovery feel personal", "tag": "AUDIENCE", "text": f"Share one useful, genuinely local detail for {audience}. Pair a location tag with a customer question to invite real conversation.", "action": "Add a local detail"},
        {"title": "Let a small offer do a big job", "tag": "PROMOTION", "text": f"Try a curated bundle or free add-on for {category}. Give the offer a clear end date and track redemptions before increasing your discount.", "action": "Try a thoughtful bundle"},
    ]
    try:
        result, demo = generate(
            f"Give four practical ethical marketing improvement recommendations for a small business. Return JSON object with recommendations array of {fallback}. Business category: {category}. Campaigns saved: {campaigns}.",
            {"recommendations": fallback},
        )
    except RuntimeError as error:
        return fail(str(error), 502)
    recommendations_result = result.get("recommendations") if isinstance(result, dict) else None
    if not isinstance(recommendations_result, list) or not all(
        isinstance(item, dict) and all(
            isinstance(item.get(key), str) for key in ("title", "tag", "text", "action")
        )
        for item in recommendations_result
    ):
        return fail("The AI provider returned incomplete recommendations. Please try again.", 502)
    return jsonify({"recommendations": recommendations_result, "demo": demo})


@api.get("/content")
def list_content():
    with get_db() as db:
        rows = db.execute("""SELECT id,product,platform,tone,caption,hashtags,description,
            call_to_action,created_at FROM generated_content WHERE user_id=? ORDER BY created_at DESC LIMIT 20""",
            (current_user_id(),)).fetchall()
    result = []
    for row in rows:
        item = dict(row)
        item["hashtags"] = json.loads(item["hashtags"])
        result.append(item)
    return jsonify({"content": result})
