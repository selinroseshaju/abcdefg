from datetime import datetime
from sqlalchemy.orm import Session
from models import Flashcard, FlashcardDeck, MemoryItem, Profile, UnlockedSticker

PREMADE_DECKS = [
    {
        "slug": "alphabets",
        "title": "Alphabet Forest A–Z",
        "topic": "Alphabets",
        "description": "Giant colourful letters with phonics sounds and friendly forest examples.",
        "cards": [
            ("A", "Apple — A makes the /æ/ sound as in Apple", "A is for Apple", "apple"),
            ("B", "Ball — B makes the /b/ sound as in Ball", "B is for Ball", "ball"),
            ("C", "Cat — C makes the /k/ sound as in Cat", "C is for Cat", "cat"),
            ("D", "Duck — D makes the /d/ sound as in Duck", "D is for Duck", "duck"),
            ("E", "Elephant — E makes the /ɛ/ sound as in Elephant", "E is for Elephant", "elephant"),
            ("F", "Fish — F makes the /f/ sound as in Fish", "F is for Fish", "fish"),
            ("S", "Sun — S makes the /s/ sound as in Sun", "S is for Sun", "sun"),
            ("M", "Moon — M makes the /m/ sound as in Moon", "M is for Moon", "moon"),
        ],
    },
    {
        "slug": "fruits",
        "title": "Sunny Orchard Fruits",
        "topic": "Fruits",
        "description": "Sweet and healthy fruits from WonderWorld's orchards.",
        "cards": [
            ("Apple", "A crunchy red or green fruit that grows on trees.", "Apple", "apple"),
            ("Banana", "A curved yellow fruit rich in energy.", "Banana", "banana"),
            ("Mango", "A golden sweet tropical fruit.", "Mango", "mango"),
            ("Strawberry", "A bright red berry covered in tiny seeds.", "Strawberry", "strawberry"),
            ("Watermelon", "A giant green melon with juicy pink fruit inside.", "Watermelon", "watermelon"),
            ("Grapes", "Small round purple or green berries in bunches.", "Grapes", "grapes"),
        ],
    },
    {
        "slug": "vegetables",
        "title": "Garden Vegetables",
        "topic": "Vegetables",
        "description": "Crunchy, colourful garden vegetables with pictures and pronunciation.",
        "cards": [
            ("Carrot", "A crunchy orange root vegetable rabbits love!", "Carrot", "carrot"),
            ("Tomato", "A juicy red garden fruit-vegetable used in sauces!", "Tomato", "tomato"),
            ("Broccoli", "A healthy green vegetable that looks like a mini tree!", "Broccoli", "broccoli"),
            ("Corn", "Sweet golden yellow kernels wrapped in green leaves!", "Corn", "corn"),
            ("Pumpkin", "A big round orange squash grown in autumn!", "Pumpkin", "pumpkin"),
        ],
    },
    {
        "slug": "animals",
        "title": "Jungle & Farm Friends",
        "topic": "Animals",
        "description": "Friendly animals, their habitats, and the sounds they make.",
        "cards": [
            ("Lion", "The golden king of the savanna who roars!", "Lion", "lion"),
            ("Elephant", "A gentle giant with a long trunk who trumpets!", "Elephant", "elephant"),
            ("Butterfly", "A colourful winged insect that visits flowers.", "Butterfly", "butterfly"),
            ("Dolphin", "A playful ocean swimmer who clicks and whistles.", "Dolphin", "dolphin"),
            ("Owl", "A wise night bird with big round eyes who hoots.", "Owl", "owl"),
            ("Turtle", "A calm creature with a cosy protective shell.", "Turtle", "turtle"),
        ],
    },
    {
        "slug": "colours",
        "title": "Rainbow Palette",
        "topic": "Colours",
        "description": "Primary, secondary, and magical rainbow colours.",
        "cards": [
            ("Red", "A warm primary colour like strawberries and fire engines.", "Red", "color-red"),
            ("Blue", "A cool primary colour like the bright daytime sky.", "Blue", "color-blue"),
            ("Yellow", "A sunny primary colour like bananas and stars.", "Yellow", "color-yellow"),
            ("Green", "Red? No! Blue + Yellow makes Green like grass and leaves.", "Green", "color-green"),
            ("Orange", "Red + Yellow makes Orange like carrots and pumpkins.", "Orange", "color-orange"),
            ("Purple", "Red + Blue makes Purple like grapes and magic crystals.", "Purple", "color-purple"),
        ],
    },
    {
        "slug": "shapes",
        "title": "Shape Island Wonders",
        "topic": "Shapes",
        "description": "2D and 3D shapes found across the kingdom.",
        "cards": [
            ("Circle", "A perfectly round shape with no corners.", "Circle", "shape-circle"),
            ("Triangle", "A shape with 3 straight sides and 3 corners.", "Triangle", "shape-triangle"),
            ("Square", "A shape with 4 equal sides and 4 corners.", "Square", "shape-square"),
            ("Star", "A sparkling shape with pointy beams.", "Star", "shape-star"),
            ("Cube", "A 3D box shape with 6 square faces.", "Cube", "shape-cube"),
            ("Sphere", "A 3D ball shape that rolls smoothly.", "Sphere", "shape-sphere"),
        ],
    },
    {
        "slug": "numbers",
        "title": "Number Kingdom Treasures",
        "topic": "Numbers",
        "description": "Counting numbers and number words from 1 to 20.",
        "cards": [
            ("1 — One", "A single shining golden star.", "One", "num-1"),
            ("2 — Two", "A pair of fluttering butterflies.", "Two", "num-2"),
            ("3 — Three", "Three bouncy apples in a basket.", "Three", "num-3"),
            ("5 — Five", "Five stars to unlock Tiko's counting bridge.", "Five", "num-5"),
            ("10 — Ten", "Ten toes and ten fingers!", "Ten", "num-10"),
        ],
    },
    {
        "slug": "vocabulary",
        "title": "WonderWorld Vocabulary",
        "topic": "Vocabulary",
        "description": "Action words, nature words, and magical story words.",
        "cards": [
            ("Explore", "To travel around and discover new things!", "Explore", "compass"),
            ("Kindness", "Being warm, gentle, and helpful to others.", "Kindness", "heart"),
            ("Rainbow", "A colourful arc in the sky when sun meets rain.", "Rainbow", "rainbow"),
            ("Crystal", "A shimmering stone that glows with light.", "Crystal", "crystal"),
        ],
    },
    {
        "slug": "science",
        "title": "Little Scientist Lab",
        "topic": "Science",
        "description": "Weather, senses, plants, and day & night.",
        "cards": [
            ("Sun", "Gives Earth warm light during the day.", "Sun", "sun"),
            ("Rain", "Water droplets falling from clouds to help plants grow.", "Rain", "rain"),
            ("Seed", "A tiny treasure that grows into a plant with water and sun.", "Seed", "seed"),
            ("Five Senses", "Seeing, hearing, smelling, tasting, and touching!", "Five Senses", "senses"),
        ],
    },
    {
        "slug": "everyday-english",
        "title": "Everyday Kind Words",
        "topic": "Everyday English",
        "description": "Polite greetings, sharing, and daily routines.",
        "cards": [
            ("Please", "A magic polite word when asking kindly.", "Please", "sparkle"),
            ("Thank You", "Saying we feel grateful when someone helps us.", "Thank You", "heart"),
            ("Good Morning", "A cheerful greeting when we wake up.", "Good Morning", "sun"),
            ("Sharing", "Letting friends play and learn together.", "Sharing", "friends"),
        ],
    },
]

INITIAL_MEMORY_CONCEPTS = [
    ("alpha-a", "alphabet-forest", "Alphabets", "Which fruit starts with the letter A?", "Apple"),
    ("num-5", "number-kingdom", "Numbers", "How many stars unlock Tiko's bridge?", "5"),
    ("color-green", "colour-paradise", "Colours", "Which colour do Blue and Yellow make?", "Green"),
    ("animal-owl", "animal-jungle", "Animals", "Which wise bird says Hoot?", "Owl"),
]


def seed_database(db: Session):
    # Ensure default profile exists
    profile = db.query(Profile).first()
    if not profile:
        profile = Profile(
            name="Isa",
            character_name="Milo",
            avatar="meadow-explorer",
            favorite_color="#38bdf8",
            pet_sticker="dragon",
            age_group=5,
            stars=3,
        )
        db.add(profile)
        db.flush()

        # Welcome sticker
        db.add(UnlockedSticker(profile_id=profile.id, sticker_id="star-explorer"))

        # Initial memory garden seeds
        for cid, wid, topic, prompt, ans in INITIAL_MEMORY_CONCEPTS:
            db.add(
                MemoryItem(
                    profile_id=profile.id,
                    concept_id=cid,
                    world_id=wid,
                    topic=topic,
                    prompt=prompt,
                    answer=ans,
                    mastery_level=1,
                    next_review_at=datetime.utcnow(),
                )
            )

    # Seed premade flashcard decks
    for deck_data in PREMADE_DECKS:
        exists = db.query(FlashcardDeck).filter(FlashcardDeck.slug == deck_data["slug"]).first()
        if not exists:
            deck = FlashcardDeck(
                slug=deck_data["slug"],
                title=deck_data["title"],
                topic=deck_data["topic"],
                description=deck_data["description"],
                is_premade=True,
            )
            db.add(deck)
            db.flush()
            for front, back, pron, hint in deck_data["cards"]:
                db.add(
                    Flashcard(
                        deck_id=deck.id,
                        front=front,
                        back=back,
                        pronunciation_text=pron,
                        image_hint=hint,
                    )
                )

    db.commit()
