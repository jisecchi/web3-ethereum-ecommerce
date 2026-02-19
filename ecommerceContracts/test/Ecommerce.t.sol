// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/Ecommerce.sol";
import "../src/libs/CompanyLib.sol";
import "../src/libs/ProductLib.sol";
import "../src/libs/CartLib.sol";
import "../src/libs/InvoiceLib.sol";

// Minimal ERC20 for testing
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockEuroToken is ERC20 {
    constructor() ERC20("EuroToken", "EURT") {}

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }

    function decimals() public pure override returns (uint8) {
        return 6;
    }
}

contract EcommerceTest is Test {
    Ecommerce public ecommerce;
    MockEuroToken public token;

    address public companyOwner = makeAddr("companyOwner");
    address public customer = makeAddr("customer");
    address public stranger = makeAddr("stranger");

    function setUp() public {
        token = new MockEuroToken();
        ecommerce = new Ecommerce(address(token));

        // Fund customer with tokens
        token.mint(customer, 10_000e6);
    }

    // ──────────── Company ────────────

    function test_RegisterCompany() public {
        vm.prank(companyOwner);
        uint256 id = ecommerce.registerCompany("Mi Tienda", "ES12345678A");
        assertEq(id, 1);

        CompanyLib.Company memory c = ecommerce.getCompany(1);
        assertEq(c.name, "Mi Tienda");
        assertEq(c.companyAddress, companyOwner);
        assertTrue(c.isActive);
    }

    function test_RegisterCompany_RevertIfDuplicate() public {
        vm.prank(companyOwner);
        ecommerce.registerCompany("Mi Tienda", "ES12345678A");

        vm.prank(companyOwner);
        vm.expectRevert(CompanyLib.CompanyAlreadyRegistered.selector);
        ecommerce.registerCompany("Otra Tienda", "ES99999999B");
    }

    function test_GetAllCompanies() public {
        vm.prank(companyOwner);
        ecommerce.registerCompany("Tienda A", "TAX-A");
        vm.prank(customer);
        ecommerce.registerCompany("Tienda B", "TAX-B");

        CompanyLib.Company[] memory companies = ecommerce.getAllCompanies();
        assertEq(companies.length, 2);
    }

    // ──────────── Products ────────────

    function _registerCompanyAndAddProduct() internal returns (uint256 companyId, uint256 productId) {
        vm.prank(companyOwner);
        companyId = ecommerce.registerCompany("Mi Tienda", "ES12345678A");

        vm.prank(companyOwner);
        productId = ecommerce.addProduct(companyId, "Producto A", "Desc A", 10e6, 100, "QmHash1");
    }

    function test_AddProduct() public {
        (uint256 companyId, uint256 productId) = _registerCompanyAndAddProduct();
        assertEq(productId, 1);

        ProductLib.Product memory p = ecommerce.getProduct(1);
        assertEq(p.name, "Producto A");
        assertEq(p.price, 10e6);
        assertEq(p.stock, 100);
        assertEq(p.companyId, companyId);
    }

    function test_AddProduct_RevertIfNotOwner() public {
        vm.prank(companyOwner);
        uint256 companyId = ecommerce.registerCompany("Mi Tienda", "ES12345678A");

        vm.prank(stranger);
        vm.expectRevert(CompanyLib.NotCompanyOwner.selector);
        ecommerce.addProduct(companyId, "Hack", "desc", 1e6, 1, "");
    }

    function test_UpdateProduct() public {
        (uint256 companyId, uint256 productId) = _registerCompanyAndAddProduct();

        vm.prank(companyOwner);
        ecommerce.updateProduct(companyId, productId, 15e6, 200);

        ProductLib.Product memory p = ecommerce.getProduct(productId);
        assertEq(p.price, 15e6);
        assertEq(p.stock, 200);
    }

    function test_GetAllProducts() public {
        vm.prank(companyOwner);
        uint256 companyId = ecommerce.registerCompany("Mi Tienda", "ES12345678A");

        vm.startPrank(companyOwner);
        ecommerce.addProduct(companyId, "A", "d", 10e6, 100, "");
        ecommerce.addProduct(companyId, "B", "d", 25e6, 50, "");
        vm.stopPrank();

        ProductLib.Product[] memory products = ecommerce.getAllProducts();
        assertEq(products.length, 2);
    }

    // ──────────── Cart ────────────

    function test_AddToCart() public {
        (, uint256 productId) = _registerCompanyAndAddProduct();

        vm.prank(customer);
        ecommerce.addToCart(productId, 2);

        CartLib.CartItem[] memory cart = ecommerce.getCart(customer);
        assertEq(cart.length, 1);
        assertEq(cart[0].productId, productId);
        assertEq(cart[0].quantity, 2);
    }

    function test_AddToCart_IncreasesQuantity() public {
        (, uint256 productId) = _registerCompanyAndAddProduct();

        vm.startPrank(customer);
        ecommerce.addToCart(productId, 2);
        ecommerce.addToCart(productId, 3);
        vm.stopPrank();

        CartLib.CartItem[] memory cart = ecommerce.getCart(customer);
        assertEq(cart.length, 1);
        assertEq(cart[0].quantity, 5);
    }

    function test_RemoveFromCart() public {
        (, uint256 productId) = _registerCompanyAndAddProduct();

        vm.startPrank(customer);
        ecommerce.addToCart(productId, 2);
        ecommerce.removeFromCart(productId);
        vm.stopPrank();

        CartLib.CartItem[] memory cart = ecommerce.getCart(customer);
        assertEq(cart.length, 0);
    }

    // ──────────── Full Flow: Cart → Invoice → Payment ────────────

    function test_FullPurchaseFlow() public {
        // 1. Register company & products
        vm.prank(companyOwner);
        uint256 companyId = ecommerce.registerCompany("Mi Tienda", "ES12345678A");

        vm.startPrank(companyOwner);
        uint256 prodA = ecommerce.addProduct(companyId, "Producto A", "d", 10e6, 100, "");
        uint256 prodB = ecommerce.addProduct(companyId, "Producto B", "d", 25e6, 50, "");
        vm.stopPrank();

        // 2. Customer adds to cart
        vm.startPrank(customer);
        ecommerce.addToCart(prodA, 2); // 20 EUR
        ecommerce.addToCart(prodB, 1); // 25 EUR
        vm.stopPrank();

        // 3. Customer creates invoice
        vm.prank(customer);
        uint256 invoiceId = ecommerce.createInvoice(companyId);

        InvoiceLib.InvoiceInfo memory inv = ecommerce.getInvoice(invoiceId);
        assertEq(inv.totalAmount, 45e6); // 45 EUR
        assertFalse(inv.isPaid);

        // Cart cleared after invoice creation
        CartLib.CartItem[] memory cart = ecommerce.getCart(customer);
        assertEq(cart.length, 0);

        // 4. Customer approves token transfer & pays
        vm.startPrank(customer);
        token.approve(address(ecommerce), inv.totalAmount);
        ecommerce.processPayment(invoiceId);
        vm.stopPrank();

        // 5. Verify
        InvoiceLib.InvoiceInfo memory paidInv = ecommerce.getInvoice(invoiceId);
        assertTrue(paidInv.isPaid);

        // Company received tokens
        assertEq(token.balanceOf(companyOwner), 45e6);
        // Customer balance decreased
        assertEq(token.balanceOf(customer), 10_000e6 - 45e6);

        // Stock decreased
        ProductLib.Product memory pa = ecommerce.getProduct(prodA);
        assertEq(pa.stock, 98);
        ProductLib.Product memory pb = ecommerce.getProduct(prodB);
        assertEq(pb.stock, 49);
    }

    function test_ProcessPayment_RevertIfNotInvoiceOwner() public {
        vm.prank(companyOwner);
        uint256 companyId = ecommerce.registerCompany("Mi Tienda", "ES12345678A");

        vm.prank(companyOwner);
        ecommerce.addProduct(companyId, "A", "d", 10e6, 100, "");

        vm.prank(customer);
        ecommerce.addToCart(1, 1);

        vm.prank(customer);
        uint256 invoiceId = ecommerce.createInvoice(companyId);

        vm.prank(stranger);
        vm.expectRevert("Not invoice owner");
        ecommerce.processPayment(invoiceId);
    }

    // ──────────── Stock Control ────────────

    function test_ProcessPayment_RevertIfInsufficientStock() public {
        vm.prank(companyOwner);
        uint256 companyId = ecommerce.registerCompany("Mi Tienda", "ES12345678A");

        vm.prank(companyOwner);
        ecommerce.addProduct(companyId, "Limited", "d", 5e6, 1, ""); // stock = 1

        vm.prank(customer);
        ecommerce.addToCart(1, 5); // wants 5

        vm.prank(customer);
        uint256 invoiceId = ecommerce.createInvoice(companyId);

        vm.startPrank(customer);
        token.approve(address(ecommerce), 25e6);
        vm.expectRevert(ProductLib.InsufficientStock.selector);
        ecommerce.processPayment(invoiceId);
        vm.stopPrank();
    }
}
