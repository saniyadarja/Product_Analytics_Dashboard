# 📊 Product Analytics Dashboard — Product Dashboard
### Task 13 — Toy Dashboard Project

A fully responsive Amazon/Flipkart-style product dashboard built with HTML, CSS, and JavaScript.

---

## 👩‍💻 Author
**Kumpati Saniya Darja**
Internship Task 13 — Toy Dashboard Project

---

## 🚀 How to Run

1. Download and unzip the folder
2. Open `index.html` in any browser
3. Dashboard loads automatically — no setup needed

---

## ✅ Features

| Feature | Description |
|---|---|
| API Integration | 100+ products from DummyJSON API |
| Loading State | Animated spinner while fetching |
| Empty State | Message when no products match filters |
| Error State | Error message with Retry button |
| Search | Real-time search by name, brand, description |
| Category Filter | Sidebar + dropdown category filter |
| Sort | Default, Price Low/High, Top Rated, Best Discount |
| Price Filter | Range slider to filter by max price |
| Rating Filter | Filter by minimum star rating |
| Discount Filter | Filter by minimum discount percentage |
| Pagination | 20 products per page with page navigation |
| Stats Bar | Live count of products, categories, avg price, rating, discount |
| Add to Dashboard | Dashboard counter updates on each add |
| Responsive | Desktop, Tablet, Mobile layouts |

---

## 📁 Folder Structure

```
Toy_Dashboard/
├── index.html        # Page structure
├── style.css         # Amazon/Flipkart style design
├── script.js         # API, filtering, sorting, pagination logic
├── README.md         # Documentation
├── screenshots/      # Project screenshots
└── report/           # Internship task report
```

---

## 🌐 API Used

**DummyJSON** — https://dummyjson.com/products?limit=100

- No API key required
- 100+ products across 20+ categories
- Returns: title, image, price, rating, discount, category, brand, stock

---

## 🧠 Concepts Demonstrated

- Fetch API & Async/Await
- JSON data parsing and manipulation
- DOM Manipulation
- Loading / Empty / Error state management
- Real-time search and multi-filter logic
- Pagination logic
- Responsive CSS Grid & Flexbox
- CSS Custom Properties

---

## 📸 States

| State | Trigger |
|---|---|
| Loading | While API request runs |
| Products Grid | Successful API response |
| Empty | Search/filter returns no results |
| Error | Network failure or API error |
