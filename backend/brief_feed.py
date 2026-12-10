"""Build a small ChatGPT-readable input alongside the published dataset."""

from datetime import datetime

from backend.cli import ROOT
from backend.digest import select_articles
from backend.export import atomic_json
from backend.models import Dataset


def main():
    directory = ROOT / "web/public/data"
    dataset = Dataset.model_validate_json((directory / "latest.json").read_bytes())
    selected = select_articles(
        dataset, datetime.fromisoformat(dataset.generated_at), allow_empty=True
    )
    atomic_json(
        directory / "uk-brief.json",
        {
            "collected_at": dataset.generated_at,
            "scope": "UK publisher editions, articles from the 24 hours before collection",
            "articles": [
                {
                    "title": a.title,
                    "excerpt": a.summary[:400],
                    "publisher": source.name,
                    "editorial_label": source.political_leaning,
                    "published_at": a.published_at,
                    "url": str(a.url),
                }
                for a, source in selected
            ],
        },
    )


if __name__ == "__main__":
    main()
