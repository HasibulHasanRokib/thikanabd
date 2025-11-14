# ThikaBD – Bangladesh Administrative Data API

**Created by Md. Hasibul Hasan Rokib**

ThikaBD is a free and open web API providing structured administrative data of Bangladesh. It includes Divisions, Districts, Thanas/Upazilas, Post Offices/Sub Offices, and Postcodes — all accessible without authentication.

---

## 🚀 Features

- Complete dataset of Bangladesh’s administrative units
- Simple REST API endpoints
- Fast, reliable, and free to use
- Perfect for production apps, academic projects, and automation

---

## 📦 Base URL

```
https://your-domain.com/api
```

_(Replace with your actual deployed URL)_

---

## 📚 Endpoints

### 🔹 Get All Divisions

```
GET /api/divisions
```

**Response example:**

```json
[
  {
    "name": "Dhaka",
    "districts": [...]
  }
]
```

### 🔹 Get a Specific Division

```
GET /api/divisions/{division}
```

Example:

```
GET /api/divisions/Dhaka
```

---

### 🔹 Get All Districts

```
GET /api/districts
```

### 🔹 Get a Specific District

```
GET /api/districts/{district}
```

Example:

```
GET /api/districts/Comilla
```

---

### 🔹 Get a Thana/Upazila

```
GET /api/thanas/{thana}
```

Example:

```
GET /api/thanas/Savar
```

---

## 📁 Folder Structure

```
app/
 └─ api/
     ├─ divisions/
     │   ├─ route.ts
     │   └─ [division]/route.ts
     ├─ districts/
     │   ├─ route.ts
     │   └─ [district]/route.ts
     └─ thanas/
         └─ [thana]/route.ts
```

---

## 🛠️ Technologies Used

- **Next.js (App Router)**
- **TypeScript**
- **Prisma** (if used for data handling)
- **Node.js**

---

## 📜 License

MIT License — feel free to use it in your own apps.

---

## 🤝 Contributing

Pull requests are welcome! If you want to add more datasets or improve API performance, feel free to open an issue.

---

## ⭐ Support

If you find ThikaBD helpful, consider giving the repository a star on GitHub!

---

### Made with ❤️ for developers in Bangladesh.
