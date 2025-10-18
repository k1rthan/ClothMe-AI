ClothMe AI is a simple clothing catalog and review system designed to showcase clothing items, customer reviews, and AI-powered recommendations.
It provides a clean interface for browsing items, searching by title or category, and adding customer reviews with machine learning predictions on whether a product is recommended or not.

Features:

1.Catalog Browsing: Browse items from a clothing dataset with titles, descriptions, and categories.
2.Search: Search for items by clothing title (supports variations like “dress” / “dresses”).
3.Customer Reviews: View existing reviews and add new ones through a review form.
4.AI-Powered Recommendation: When adding a review, the system predicts if the item is recommended (based on TF-IDF + Logistic Regression).
5.Override Option: Customers can override the model’s prediction with their own choice.


Project Structure
project/
│
├── app.py                    # Flask backend (routes, API, ML model integration)
├── assignment3_ii.csv        # Original dataset with clothing items + reviews
├── new_reviews.csv           # Stores newly added reviews
├── requirements.txt          # Python dependencies
├── README.txt                # Project documentation (this file)
│
├── model/                    # Pre-trained ML models and vectorizer
│   ├── logistic_model_tfidf.pkl
│   └── tfidf_vectorizer.pkl
│
├── static/                   # Static assets (CSS, JS)
│   ├── css/
│   │   └── styles.css
│   ├── images/
│   │   └── bg.png (background image)
│   └── js/
│       ├── main.js           # Handles search and catalog rendering
│       ├── item.js           # Loads item details + reviews
│       └── review.js         # Handles review form + submission
│
└── templates/                # HTML templates rendered by Flask
    ├── index.html            # Landing page (catalog + search)
    ├── item.html             # Item detail page with reviews
    ├── review.html           # Review form
    └── about.html            # About page



Prerequisites

Python 3.8+

Flask

scikit-learn, pandas, numpy, pickle

Setup

Clone or download this project.

Install dependencies:

pip install -r requirements.txt


Run the Flask app:

python app.py


Open your browser and visit:

http://127.0.0.1:5000

