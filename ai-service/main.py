"""
Civic Platform AI Service
FastAPI microservice for issue classification, prioritization, and analytics.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re
import json
import os

app = FastAPI(title="Civic Platform AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory issue store for duplicate detection ──────────────────────────
stored_issues: List[dict] = []
vectorizer = TfidfVectorizer(stop_words="english", max_features=5000)

CATEGORIES = {
    "road": ["pothole", "crack", "road", "pavement", "sidewalk", "curb", "speed bump"],
    "water": ["flood", "water", "pipe", "leak", "drain", "sewer", "puddle"],
    "lighting": ["light", "lamp", "dark", "streetlight", "bulb", "illumination"],
    "electricity": ["power", "electric", "outage", "voltage", "transformer", "grid"],
    "waste": ["garbage", "trash", "litter", "dump", "waste", "bin", "rubbish"],
    "trees": ["tree", "branch", "fallen", "overgrown", "park", "grass", "shrub"],
    "traffic": ["signal", "traffic", "sign", "crosswalk", "intersection", "jam"],
    "building": ["building", "structure", "wall", "graffiti", "vandalism", "facade"],
    "noise": ["noise", "loud", "sound", "music", "construction", "disturbance"],
}

URGENCY_KEYWORDS = {
    "critical": ["dangerous", "hazardous", "emergency", "urgent", "severe", "critical", "accident"],
    "high": ["broken", "blocked", "damaged", "unsafe", "major", "serious"],
    "medium": ["needs", "repair", "issue", "problem", "complaint"],
    "low": ["minor", "small", "cosmetic", "suggest", "improve"],
}


class ImageRequest(BaseModel):
    image_url: Optional[str] = None
    image_base64: Optional[str] = None


class TextRequest(BaseModel):
    title: str
    description: str


class PriorityRequest(BaseModel):
    description: str
    category: str
    severity: Optional[str] = "MEDIUM"
    latitude: float
    longitude: float
    existing_issues_nearby: Optional[int] = 0


class DuplicateRequest(BaseModel):
    title: str
    description: str
    latitude: float
    longitude: float
    issue_id: Optional[str] = None


def classify_text_to_category(text: str) -> tuple[str, float]:
    text_lower = text.lower()
    scores = {}
    for cat, keywords in CATEGORIES.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > 0:
            scores[cat] = score

    if not scores:
        return "general", 0.3

    best = max(scores, key=scores.get)
    confidence = min(scores[best] / 5, 1.0)
    return best, confidence


def extract_urgency(text: str) -> str:
    text_lower = text.lower()
    for level, keywords in URGENCY_KEYWORDS.items():
        if any(kw in text_lower for kw in keywords):
            return level
    return "medium"


@app.get("/health")
def health():
    return {"status": "ok", "service": "civic-ai"}


@app.post("/classify-image")
async def classify_image(req: ImageRequest):
    """
    In production: use a vision model (e.g. CLIP, ResNet) to classify image.
    This is a mock implementation that returns a plausible response.
    """
    # Production would use: transformers pipeline or AWS Rekognition
    return {
        "category": "road",
        "subcategory": "pothole",
        "confidence": 0.87,
        "labels": ["road damage", "infrastructure", "pothole"],
        "severity_estimate": "high",
    }


@app.post("/analyze-text")
async def analyze_text(req: TextRequest):
    """Analyze issue text to extract category, urgency, and key entities."""
    combined = f"{req.title} {req.description}"
    category, confidence = classify_text_to_category(combined)
    urgency = extract_urgency(combined)

    # Extract potential addresses/locations via simple regex
    location_patterns = re.findall(r'\d+\s+[A-Z][a-z]+\s+(?:Street|St|Avenue|Ave|Road|Rd|Lane|Ln)', combined)

    severity_map = {"critical": "CRITICAL", "high": "HIGH", "medium": "MEDIUM", "low": "LOW"}

    return {
        "category": category,
        "confidence": round(confidence, 2),
        "urgency": urgency,
        "suggested_severity": severity_map.get(urgency, "MEDIUM"),
        "extracted_locations": location_patterns,
        "keywords": list(set(w for w in combined.lower().split() if len(w) > 4))[:10],
    }


@app.post("/priority-score")
async def priority_score(req: PriorityRequest):
    """
    Compute a priority score 0-100 based on:
    - Severity weight
    - Nearby issue density
    - Category urgency
    - Textual urgency signals
    """
    severity_weights = {"CRITICAL": 40, "HIGH": 30, "MEDIUM": 20, "LOW": 10}
    base = severity_weights.get(req.severity or "MEDIUM", 20)

    # Urgency from description
    urgency = extract_urgency(req.description)
    urgency_bonus = {"critical": 30, "high": 20, "medium": 10, "low": 5}.get(urgency, 10)

    # Density bonus
    density_bonus = min(req.existing_issues_nearby * 2, 20)

    # Category urgency
    high_urgency_categories = ["road", "water", "traffic", "building", "electricity"]
    category_bonus = 10 if req.category in high_urgency_categories else 0

    score = min(base + urgency_bonus + density_bonus + category_bonus, 100)

    return {
        "score": score,
        "breakdown": {
            "severity": base,
            "urgency": urgency_bonus,
            "density": density_bonus,
            "category": category_bonus,
        },
    }


@app.post("/duplicate-check")
async def duplicate_check(req: DuplicateRequest):
    """Check if this issue is a duplicate using text similarity and proximity."""
    if not stored_issues:
        if req.issue_id:
            stored_issues.append({
                "id": req.issue_id,
                "text": f"{req.title} {req.description}",
                "lat": req.latitude,
                "lng": req.longitude,
            })
        return {"is_duplicate": False, "similar_issues": []}

    # Geographic filter: within ~500m
    nearby = []
    for issue in stored_issues:
        lat_diff = abs(issue["lat"] - req.latitude)
        lng_diff = abs(issue["lng"] - req.longitude)
        if lat_diff < 0.005 and lng_diff < 0.005:  # ~500m
            nearby.append(issue)

    if not nearby:
        if req.issue_id:
            stored_issues.append({"id": req.issue_id, "text": f"{req.title} {req.description}", "lat": req.latitude, "lng": req.longitude})
        return {"is_duplicate": False, "similar_issues": []}

    # TF-IDF similarity
    texts = [i["text"] for i in nearby] + [f"{req.title} {req.description}"]
    try:
        tfidf = vectorizer.fit_transform(texts)
        similarities = cosine_similarity(tfidf[-1:], tfidf[:-1])[0]
        similar = [
            {"id": nearby[i]["id"], "similarity": float(similarities[i])}
            for i in range(len(nearby))
            if similarities[i] > 0.7
        ]
        is_dup = len(similar) > 0 and similar[0]["similarity"] > 0.85
    except Exception:
        similar, is_dup = [], False

    if req.issue_id and not is_dup:
        stored_issues.append({"id": req.issue_id, "text": f"{req.title} {req.description}", "lat": req.latitude, "lng": req.longitude})

    return {"is_duplicate": is_dup, "similar_issues": similar}


@app.get("/hotspots")
async def get_hotspots():
    """Return geographic clusters of issues (hotspots)."""
    if len(stored_issues) < 3:
        return {"hotspots": []}

    # Simple grid-based clustering
    grid: dict = {}
    for issue in stored_issues:
        key = (round(issue["lat"], 2), round(issue["lng"], 2))
        grid[key] = grid.get(key, 0) + 1

    hotspots = [
        {"latitude": k[0], "longitude": k[1], "count": v, "intensity": min(v / 10, 1.0)}
        for k, v in grid.items()
        if v >= 2
    ]
    hotspots.sort(key=lambda x: x["count"], reverse=True)

    return {"hotspots": hotspots[:20]}
