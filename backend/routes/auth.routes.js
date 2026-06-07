const express = require('express');
const router = express.Router();
const {
  customerLogin, customerRegister, adminLogin, logout, forgotPassword
} = require('../controllers/auth.controller');

router.post('/customer/login', customerLogin);
router.post('/customer/register', customerRegister);
router.post('/customer/logout', logout);
router.post('/admin/login', adminLogin);
router.post('/admin/logout', logout);
router.post('/forgot-password', forgotPassword);

module.exports = router;
