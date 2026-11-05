const menuModel = require('../models/menu');

function index(req, res) {
    const bestSellers = menuModel.getBestSellers();
    res.render('home', { bestSellers, currentPage: 'home' });
}

module.exports = { index };
