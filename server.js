
    ```js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'replace-this-with-a-secure-secret';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// -------------------------------
// File paths
// -------------------------------
const productsFile = path.join(__dirname, 'products.json');
const ordersFile = path.join(__dirname, 'orders.json');
const settingsFile = path.join(__dirname, 'settings.json');
const typesFile = path.join(__dirname, 'types.json');

// -------------------------------
// Create default files if missing
// -------------------------------
function createFileIfMissing(filePath, defaultData) {
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
    }
}

createFileIfMissing(productsFile, [
    {
        id: 1,
        name: 'Wall Hanging',
        description: 'Beautiful handmade decor.',
        price: 42,
        discount: 0,
        images: ['https://via.placeholder.com/300'],
        video: null,
        type: 'Wall Hangings',
        featured: true
    }
]);

createFileIfMissing(ordersFile, []);
createFileIfMissing(settingsFile, {
    websiteName: 'Curled Macrame'
});
createFileIfMissing(typesFile, [
    'Wall Hangings',
    'Plant Hangers',
    'Gift Sets'
]);

// -------------------------------
// Helper functions
// -------------------------------
function readJson(filePath) {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// -------------------------------
// Auth middleware
// -------------------------------
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
}

// -------------------------------
// Routes
// -------------------------------

app.get('/', (req, res) => {
    res.send('Backend running successfully');
});

// Products
app.get('/api/products', (req, res) => {
    const products = readJson(productsFile);
    res.json(products);
});

app.post('/api/products', verifyToken, (req, res) => {
    const products = readJson(productsFile);

    const newProduct = {
        id: Date.now(),
        ...req.body
    };

    products.push(newProduct);
    writeJson(productsFile, products);

    res.json({
        success: true,
        product: newProduct
    });
});

// Types
app.get('/api/types', (req, res) => {
    const types = readJson(typesFile);
    res.json(types);
});

// Settings

    app.get('/api/settings', (req, res) => {
    const settings = readJson(settingsFile);
    res.json(settings);
});

// Orders
app.get('/api/orders', verifyToken, (req, res) => {
    const orders = readJson(ordersFile);
    res.json(orders);
});

app.post('/api/orders', (req, res) => {
    const orders = readJson(ordersFile);

    const newOrder = {
        id: Date.now(),
        ...req.body,
        createdAt: new Date().toISOString()
    };

    orders.unshift(newOrder);
    writeJson(ordersFile, orders);

    res.json({
        success: true,
        order: newOrder
    });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
    const { email, password } = req.body;

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        const token = jwt.sign(
            { email: ADMIN_EMAIL },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.json({
            success: true,
            token
        });
    }

    return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
    });
});

// -------------------------------
// Start server
// -------------------------------
app.listen(PORT, () => {
    console.log(`Server running on port ${ PORT } `);
});
```

# Create these files in the SAME folder as `server.js`

## products.json

    ```json
[]
```

## orders.json

    ```json
[]
```

## settings.json

    ```json
{
  "websiteName": "Curled Macrame"
}
```

## types.json

    ```json
[
  "Wall Hangings",
  "Plant Hangers",
  "Gift Sets"
]
```

# Create`.env`

    ```env
JWT_SECRET=mysecret123
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=admin123
```

# IMPORTANT FRONTEND CHANGE

Inside`backend.js`

Replace:

```js
this.apiPath = '/api';
```

With:

```js
this.apiPath = 'https://YOUR-RENDER-URL.onrend
```
