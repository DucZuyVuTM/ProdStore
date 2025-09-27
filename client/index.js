const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');

const app = express();
const PORT = 3000;

// Configure Handlebars
app.engine('hbs', engine({
  extname: '.hbs',
  defaultLayout: false,
  helpers: {
    formatDate: (timestamp) => {
      return new Date(parseInt(timestamp)).toLocaleString('ru-RU');
    },
    eq: (a, b) => a === b
  }
}));

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
  res.render('products');
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`Web client running on http://localhost:${PORT}`);
  console.log('Open your browser and navigate to http://localhost:3000');
});