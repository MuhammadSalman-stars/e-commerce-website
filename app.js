const express = require('express');
const flash = require('connect-flash');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const path = require('path'); 
const User = require('./models/User');
const Product = require('./models/Product');
const Cart = require('./models/Cart');
const stripe = require('stripe')('sk_test_51TV56PJUFTiAxNWanP08EKVp2Dv2wb62PHTX1LGF8X4MUCeCZbvxpDYTlh6PfhDmX0V0xyHUrYvqV0KcfYrBrr3K00cb7A6zVL');

const app = express();

// --- MIDDLEWARE ---
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use(session({ 
    secret: 'mysecret', 
    resave: false, 
    saveUninitialized: true 
}));
app.use(flash());

// MongoDB Connect
mongoose.connect('mongodb://localhost:27017/jeansStore');

// --- ROUTES ---

// 1. Home Route: Login ke baad sab se pehle chalega (Sari Products Mix Dikhaye ga)
app.get('/', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    try {
        const jeansFromDB = await Product.find(); // Fetch all products (mix)
        res.render('index', { user: req.session.user, jeans: jeansFromDB, title: 'All Products' });
    } catch (err) {
        res.status(500).send("Database Error: " + err.message);
    }
});

// 2. Men Filter Route
app.get('/men', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    try {
        const menJeans = await Product.find({ category: 'men' });
        res.render('index', { user: req.session.user, jeans: menJeans, title: 'Men Collection' });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// 3. Women Filter Route
app.get('/women', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    try {
        const womenJeans = await Product.find({ category: 'women' });
        res.render('index', { user: req.session.user, jeans: womenJeans, title: 'Women Collection' });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// 4. Kids Filter Route
app.get('/kids', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    try {
        const kidsJeans = await Product.find({ category: 'kids' });
        res.render('index', { user: req.session.user, jeans: kidsJeans, title: 'Kids Collection' });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// 5. Database Seed Route (Run once to insert items)
app.get('/seed', async (req, res) => {
    try {
        await Product.deleteMany({});
        await Product.insertMany([
            // Men collection
            { name: 'Light Blue Jeans', price: 1000, image: '/menimages/blue.jpg', category: 'men' },
            { name: 'Dark Blue Denim', price: 1500, image: '/menimages/black.jpg', category: 'men' },
            { name: 'Brown Broek', price: 1200, image: '/menimages/gray.jpg', category: 'men' },
            { name: 'Black Denim', price: 1300, image: '/menimages/brown.jpg', category: 'men' },
            { name: 'Forest Green', price: 1400, image: '/menimages/green.jpg', category: 'men' },
            { name: 'Classic Denim Blue', price: 1100, image: '/menimages/naviblue.jpg', category: 'men' },
            { name: 'Sunset Orange', price: 1250, image: '/menimages/orange.jpg', category: 'men' },
            { name: 'Blue Distressed Denim', price: 1350, image: '/menimages/pink.jpg', category: 'men' },
            { name: 'Dark blue Jeans', price: 1550, image: '/menimages/red.jpg', category: 'men' },
            { name: 'Light Yellow Jeans', price: 1150, image: '/menimages/yellow.jpg', category: 'men' },
            // Women collection
            { name: 'Light Blue Jeans', price: 5000, image: '/womenimages/1.jpg', category: 'women' },  
            { name: 'Dark Blue Denim', price: 3000, image: '/womenimages/2.jpg', category: 'women' },
            { name: 'Brown Broek', price: 4000, image: '/womenimages/3.jpg', category: 'women' },
            { name: 'Black Denim', price: 3500, image: '/womenimages/4.jpg', category: 'women' },
            { name: 'Forest Green', price: 4500, image: '/womenimages/5.jpg', category: 'women' },
            { name: 'Classic Denim Blue', price: 3200, image: '/womenimages/6.jpg', category: 'women' },
            { name: 'Sunset Orange', price: 3800, image: '/womenimages/7.jpg', category: 'women' },
            { name: 'Blue Distressed Denim', price: 4200, image: '/womenimages/8.jpg', category: 'women' },
            { name: 'Dark blue Jeans', price: 4800, image: '/womenimages/9.jpg', category: 'women' },
            { name: 'Light Yellow Jeans', price: 2900, image: '/womenimages/10.jpg', category: 'women' },
            { name: 'Pink Jeans', price: 3100, image: '/womenimages/11.jpg', category: 'women' },
            { name: 'Purple Denim', price: 3600, image: '/womenimages/12.jpg', category: 'women' },
            { name: 'Red Jeans', price: 4000, image: '/womenimages/13.jpg', category: 'women' },
            { name: 'White Denim', price: 3300, image: '/womenimages/14.jpg', category: 'women' },
            { name: 'Grey Jeans', price: 3700, image: '/womenimages/15.jpg', category: 'women' },
            { name: 'Light Blue Jeans', price: 2000, image: '/womenimages/16.jpg', category: 'women' },
            { name: 'Dark Blue Denim', price: 2500, image: '/womenimages/17.jpg', category: 'women' },
            { name: 'Brown Broek', price: 2200, image: '/womenimages/18.jpg', category: 'women' },
            { name: 'Black Denim', price: 2300, image: '/womenimages/19.jpg', category: 'women' },
            { name: 'Forest Green', price: 2400, image: '/womenimages/20.jpg', category: 'women' },
            // Kids collection
            { name: 'Light Blue Jeans', price: 2000, image: '/kidsimages/1.jpg', category: 'kids' },
            { name: 'Dark Blue Denim', price: 2500, image: '/kidsimages/2.jpg', category: 'kids' },
            { name: 'Brown Broek', price: 2200, image: '/kidsimages/3.jpg', category: 'kids' },
            { name: 'Black Denim', price: 2300, image: '/kidsimages/4.jpg', category: 'kids' },
            { name: 'Forest Green', price: 2400, image: '/kidsimages/5.jpg', category: 'kids' },
            { name: 'Classic Denim Blue', price: 2100, image: '/kidsimages/6.jpg', category: 'kids' },
            { name: 'Sunset Orange', price: 2800, image: '/kidsimages/7.jpg', category: 'kids' },
            { name: 'Blue Distressed Denim', price: 3200, image: '/kidsimages/8.jpg', category: 'kids' },
            { name: 'Dark blue Jeans', price: 3500, image: '/kidsimages/9.jpg', category: 'kids' },
            { name: 'Light Yellow Jeans', price: 2900, image: '/kidsimages/10.jpg', category: 'kids' },
            { name: 'Pink Jeans', price: 3100, image: '/kidsimages/11.jpg', category: 'kids' },
            { name: 'Purple Denim', price: 3600, image: '/kidsimages/12.jpg', category: 'kids' },
            { name: 'Red Jeans', price: 4000, image: '/kidsimages/13.jpg', category: 'kids' },
            { name: 'White Denim', price: 3300, image: '/kidsimages/14.jpg', category: 'kids' },
            { name: 'Grey Jeans', price: 3700, image: '/kidsimages/15.jpg', category: 'kids' },
            { name: 'Light Blue Jeans', price: 2000, image: '/kidsimages/16.jpg', category: 'kids' }
        ]);
        res.send("<h1>Database Updated!</h1><a href='/'>Home par jao</a>");
    } catch (err) {
        res.send("Error: " + err.message);
    }
});

app.get('/success', async (req, res) => {
    if (req.session.user) {
        await Cart.findOneAndDelete({ userId: req.session.user._id });
    }
    res.send("<h1>Payment Successful! 👖</h1><a href='/'>Wapis Home par jao</a>");
});

// --- AUTH ROUTES ---
app.get('/login', (req, res) => res.render('login'));
app.get('/register', (req, res) => res.render('register'));

app.post('/register', async (req, res) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        const newUser = new User({ name: req.body.name, email: req.body.email, password: hashedPassword });
        await newUser.save();
        res.redirect('/login');
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/login', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (user && await bcrypt.compare(req.body.password, user.password)) {
            req.session.user = user;
            res.redirect('/');
        } else { res.send("Invalid Credentials"); }
    } catch (err) { res.status(500).send(err.message); }
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => res.redirect('/login'));
});

// --- CART LOGIC ---
app.post('/add-to-cart', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const { productId, price, size, color } = req.body;
    const userId = req.session.user._id;

    try {
        let cart = await Cart.findOne({ userId });
        const product = await Product.findById(productId);

        if (cart) {
            cart.items.push({ productId, name: product.name, price, size, color });
            await cart.save();
        } else {
            await Cart.create({
                userId,
                items: [{ productId, name: product.name, price, size, color }]
            });
        }
        res.redirect('/cart');
    } catch (err) { res.status(500).send("Cart Error: " + err.message); }
});

app.get('/cart', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    const cart = await Cart.findOne({ userId: req.session.user._id });
    res.render('cart', { user: req.session.user, cart: cart });
});

app.post('/cart/remove/:index', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    try {
        const index = req.params.index;
        const cart = await Cart.findOne({ userId: req.session.user._id });
        
        if (cart && cart.items.length > 0) {
            cart.items.splice(index, 1);
            await cart.save();
        }
        res.redirect('/cart');
    } catch (err) {
        console.log("Remove Error:", err);
        res.redirect('/cart');
    }
});

// --- STRIPE CHECKOUT ---
app.post('/create-checkout-session', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const cart = await Cart.findOne({ userId: req.session.user._id });
    if (!cart || cart.items.length === 0) return res.redirect('/cart');

    const line_items = cart.items.map(item => {
        return {
            price_data: {
                currency: 'pkr',
                product_data: { name: item.name },
                unit_amount: item.price * 100,
            },
            quantity: 1,
        };
    });

    const stripeSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: line_items,
        mode: 'payment',
        success_url: 'http://localhost:3000/success',
        cancel_url: 'http://localhost:3000/cart',
    });

    res.redirect(303, stripeSession.url);
});

app.listen(3000, () => console.log("Server started on http://localhost:3000"));