const menuModel = require('../models/menu');
const { perthHour } = require('../services/time');

function index(req, res) {
    const hour = perthHour();
    const activeMeal = menuModel.getActiveMealType(hour);
    const breakfast = menuModel.getByMealType('breakfast');
    const main = menuModel.getByMealType('main');
    const mealLabel = activeMeal === 'breakfast' ? 'Breakfast' : 'Main Menu';

    res.render('menu', {
        breakfast,
        main,
        activeMeal,
        mealLabel,
        currentPage: 'menu'
    });
}

module.exports = { index };
