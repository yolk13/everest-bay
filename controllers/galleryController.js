const galleryModel = require('../models/gallery');

function index(req, res) {
    const items = galleryModel.getActive();
    res.render('gallery', { items, currentPage: 'gallery' });
}

module.exports = { index };
