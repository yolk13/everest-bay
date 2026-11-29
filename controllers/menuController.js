const menuModel = require('../models/menu');
const { perthHour } = require('../services/time');

function index(req, res) {
    const hour = perthHour();
    const activeGroup = menuModel.getActiveMenuGroup(hour);
    const items = menuModel.getByMenuGroup(activeGroup);
    const categories = menuModel.getCategories(activeGroup);

    res.render('menu', {
        items,
        categories,
        activeGroup,
        menuGroups: menuModel.MENU_GROUPS,
        groupLabels: menuModel.MENU_GROUP_LABELS,
        currentPage: 'menu'
    });
}

module.exports = { index };
