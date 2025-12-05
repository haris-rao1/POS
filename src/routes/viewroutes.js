import express from 'express';
import { authenticateUser } from "../middlewares/authmiddleware.js";
import { isAuthenticated } from '../middlewares/isAuthenticated.js';
import { authorizeRoles } from '../middlewares/isAuthenticated.js';
const router = express.Router(); 

// Route for homepage
router.get('/',isAuthenticated, (req, res) => {
    res.render('login'); // Renders mainpage.ejs
});
router.get('/main',authenticateUser,authorizeRoles("/main"), (req, res) => {
    res.render('main'); // Renders mainpage.ejs
});


router.get('/sales',authenticateUser,authorizeRoles("/sales"), (req, res) => {
    res.render('sales'); // Renders mainpage.ejs
});

router.get('/returnSale',authenticateUser,authorizeRoles("/returnSale"), (req, res) => {
    res.render('returnSale'); // Renders returnSale.ejs
});

router.get('/purchase',authenticateUser,authorizeRoles("/purchase"), (req, res) => {
    res.render('purchase'); // Renders mainpage.ejs
});

router.get('/stock',authenticateUser,authorizeRoles("/stock"), (req, res) => {
    res.render('stock'); // Renders mainpage.ejs
});

router.get('/editStock',authenticateUser,authorizeRoles("/editStock"), (req, res) => {
    res.render('editStock'); // Renders mainpage.ejs
});

router.get('/editPurchase',authenticateUser,authorizeRoles("/editPurchase"), (req, res) => {
    res.render('editPurchase'); // Renders mainpage.ejs
});

router.get('/editSales',authenticateUser,authorizeRoles("/editSales"), (req, res) => {
    res.render('editSales'); // Renders mainpage.ejs
});

router.get('/reports',authenticateUser,authorizeRoles("/reports"),(req, res) => {
    res.render('reports'); // Renders mainpage.ejs
});

router.get('/notifications',authenticateUser,authorizeRoles("/notifications"), (req, res) => {
    res.render('notifications'); // Renders mainpage.ejs
});



router.get('/expense/addExpense',authenticateUser,authorizeRoles("/expense/addExpense"),(req, res) => {
    res.render('expense/addExpense'); // Renders addexpensepage.ejs
});

router.get('/expense/viewExpense',authenticateUser,authorizeRoles("/expense/viewExpense"),(req, res) => {
    res.render('expense/viewExpense'); // Renders viewexpensespage.ejs
});

router.get('/expense/expenseCategoryDetails',authenticateUser,authorizeRoles("/expense/expenseCategoryDetails"),(req, res) => {
    res.render('expense/expenseCategoryDetails'); // Renders expenseCategoryDetails.ejs
});

router.get('/accountsDetails',authenticateUser,authorizeRoles("/accountsDetails"), (req, res) => {
    res.render('accountsDetails'); // Renders mainpage.ejs
});

router.get('/bankStatement',authenticateUser,authorizeRoles("/bankStatement"), (req, res) => {
    res.render('bankStatement'); // Renders mainpage.ejs
});

router.get('/payment',authenticateUser,authorizeRoles("/payment"), (req, res) => {
    res.render('payment'); // Renders mainpage.ejs
});


router.get('/addAndViewCustomers',authenticateUser,authorizeRoles("/addAndViewCustomers"),(req, res) => {
    res.render('addAndViewCustomers'); // Renders mainpage.ejs
});

router.get('/printBarCode',authenticateUser,authorizeRoles("/printBarCode"), (req, res) => {
    res.render('printBarCode'); // Renders printBarCode.ejs
});

router.get('/saleWithScanner',authenticateUser,authorizeRoles("/saleWithScanner"), (req, res) => {
    res.render('saleWithScanner'); // Renders saleWithScanner.ejs
});

router.get('/createUser',authenticateUser,authorizeRoles("/createUser"), (req, res) => {
    res.render('createUser'); // Renders createUser.ejs
});

router.get('/settings',authenticateUser,authorizeRoles("/settings"), (req, res) => {
    res.render('settings'); // Renders settings.ejs
});

router.get('/permissionNotGranted',authenticateUser, (req, res) => {
    res.render('permissionNotGranted'); // Renders permissionNotGranted.ejs
});

router.get('/addItem',authenticateUser,authorizeRoles("/addItem"), (req, res) => {
    res.render('addItem'); // Renders addItem.ejs
});
router.get('/editItem',authenticateUser,authorizeRoles("/editItem"), (req, res) => {
    res.render('editItem'); // Renders editItem.ejs
});

router.get('/showItems',authenticateUser,authorizeRoles("/showItems"), (req, res) => {
    res.render('showItems'); // Renders showItems.ejs
});



// employee routes
router.get('/employee/addEmployee',authenticateUser,authorizeRoles("/employee/addEmployee"), (req, res) => {
    res.render('employee/addEmployee'); // Renders addEmployee.ejs
});

router.get(
  "/employee/employee",
  authenticateUser,
  authorizeRoles("/employee/employee"),
  (req, res) => {
    res.render("employee/employee");
  }
);

router.get(
  "/employee/updateEmployee",
  authenticateUser,
  authorizeRoles("/employee/updateEmployee"),
  (req, res) => {
    res.render("employee/updateEmployee");
  }
);

router.get(
  "/employee/markEmployeeAttendence",
  authenticateUser,
  authorizeRoles("/employee/markEmployeeAttendence"),
  (req, res) => {
    res.render("employee/markEmployeeAttendence");
  }
);

router.get(
  "/employee/salarySlip",
  authenticateUser,
  authorizeRoles("/employee/salarySlip"),
  (req, res) => {
    res.render("employee/salarySlip");
  }
);

router.get(
  "/employee/employeeSalary",
  authenticateUser,
  authorizeRoles("/employee/employeeSalary"),
  (req, res) => {
    res.render("employee/employeeSalary");
  }
);

router.get(
  "/employee/advanceSalary",
  authenticateUser,
  authorizeRoles("/employee/advanceSalary"),
  (req, res) => {
    res.render("employee/advanceSalary");
  }
);

router.get(
  "/employee/staffIncreament",
  authenticateUser,
  authorizeRoles("/employee/staffIncreament"),
  (req, res) => {
    res.render("employee/staffIncreament");
  }
);

router.get(
  "/employee/employeeMoreDetails",
  authenticateUser,
  authorizeRoles("/employee/employeeMoreDetails"),
  (req, res) => {
    res.render("employee/employeeMoreDetails");
  }
);

router.get(
  "/rawMaterial/addRawItem",
  authenticateUser,
  authorizeRoles("/rawMaterial/addRawItem"),
  (req, res) => {
    res.render("rawMaterial/addRawItem");
  }
);

router.get(
  "/rawMaterial/rawItemStock",
  authenticateUser,
  authorizeRoles("/rawMaterial/rawItemStock"),
  (req, res) => {
    res.render("rawMaterial/rawItemStock");
  }
);


router.get(
  "/purchaseReport",
  authenticateUser,
  authorizeRoles("/purchaseReport"),
  (req, res) => {
    res.render("purchaseReport");
  }
);


router.get(
  "/saleReport",
  authenticateUser,
  authorizeRoles("/saleReport"),
  (req, res) => {
    res.render("saleReport");
  }
);


router.get(
  "/addAndViewVendors",
  authenticateUser,
  authorizeRoles("/addAndViewVendors"),
  (req, res) => {
    res.render("addAndViewVendors");
  }
);

router.get(
  "/customerStatement",
  authenticateUser,
  authorizeRoles("/customerStatement"),
  (req, res) => {
    res.render("customerStatement");
  }
);

router.get(
  "/vendorStatement",
  authenticateUser,
  authorizeRoles("/vendorStatement"),
  (req, res) => {
    res.render("vendorStatement");
  }
);

router.get(
  "/rawMaterial/productionTicket",
  authenticateUser,
  authorizeRoles("/rawMaterial/productionTicket"),
  (req, res) => {
    res.render("rawMaterial/productionTicket");
  }
);

router.get(
  "/rawMaterial/confirmProduction",
  authenticateUser,
  authorizeRoles("/rawMaterial/confirmProduction"),
  (req, res) => {
    res.render("rawMaterial/confirmProduction");
  }
);

router.get(
  "/rawMaterial/targetProducts",
  authenticateUser,
  authorizeRoles("/rawMaterial/targetProducts"),
  (req, res) => {
    res.render("rawMaterial/targetProducts");
  }
);

router.get(
  "/rawMaterial/showPurchases",
  authenticateUser,
  authorizeRoles("/rawMaterial/showPurchases"),
  (req, res) => {
    res.render("rawMaterial/showPurchases");
  }
);


export default router;