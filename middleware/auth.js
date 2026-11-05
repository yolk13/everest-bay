function requireAdmin(req, res, next) {
    if (req.session && req.session.userId && req.session.role === 'admin') {
        return next();
    }
    res.redirect('/admin/gatekeep');
}

function requireStaff(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    res.redirect('/admin/gatekeep');
}

module.exports = { requireAdmin, requireStaff };
