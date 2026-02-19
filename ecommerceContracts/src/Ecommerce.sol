// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./libs/CompanyLib.sol";
import "./libs/ProductLib.sol";
import "./libs/CustomerLib.sol";
import "./libs/CartLib.sol";
import "./libs/InvoiceLib.sol";
import "./libs/PaymentLib.sol";

/// @title Ecommerce — Main contract integrating all e-commerce modules
contract Ecommerce {
    using CompanyLib for CompanyLib.CompanyStorage;
    using ProductLib for ProductLib.ProductStorage;
    using CustomerLib for CustomerLib.CustomerStorage;
    using CartLib for CartLib.CartStorage;
    using InvoiceLib for InvoiceLib.InvoiceStorage;

    IERC20 public immutable euroToken;
    address public owner;

    CompanyLib.CompanyStorage private companyStorage;
    ProductLib.ProductStorage private productStorage;
    CustomerLib.CustomerStorage private customerStorage;
    CartLib.CartStorage private cartStorage;
    InvoiceLib.InvoiceStorage private invoiceStorage;

    error OnlyOwner();

    modifier onlyOwner() {
        if (msg.sender != owner) revert OnlyOwner();
        _;
    }

    constructor(address _euroToken) {
        euroToken = IERC20(_euroToken);
        owner = msg.sender;
    }

    // ─────────────── Companies ───────────────

    function registerCompany(string memory name, string memory taxId) external returns (uint256) {
        return companyStorage.registerCompany(name, taxId);
    }

    function getCompany(uint256 companyId) external view returns (CompanyLib.Company memory) {
        return companyStorage.getCompany(companyId);
    }

    function getCompanyByAddress(address addr) external view returns (CompanyLib.Company memory) {
        return companyStorage.getCompanyByAddress(addr);
    }

    function getAllCompanies() external view returns (CompanyLib.Company[] memory) {
        return companyStorage.getAllCompanies();
    }

    // ─────────────── Products ───────────────

    function addProduct(
        uint256 companyId,
        string memory name,
        string memory description,
        uint256 price,
        uint256 stock,
        string memory ipfsImageHash
    ) external returns (uint256) {
        companyStorage.requireCompanyOwner(companyId);
        return productStorage.addProduct(companyId, name, description, price, stock, ipfsImageHash);
    }

    function updateProduct(uint256 companyId, uint256 productId, uint256 price, uint256 stock) external {
        companyStorage.requireCompanyOwner(companyId);
        productStorage.updateProduct(productId, price, stock);
    }

    function deactivateProduct(uint256 companyId, uint256 productId) external {
        companyStorage.requireCompanyOwner(companyId);
        productStorage.deactivateProduct(productId);
    }

    function getProduct(uint256 productId) external view returns (ProductLib.Product memory) {
        return productStorage.getProduct(productId);
    }

    function getAllProducts() external view returns (ProductLib.Product[] memory) {
        return productStorage.getAllProducts();
    }

    function getProductsByCompany(uint256 companyId) external view returns (ProductLib.Product[] memory) {
        return productStorage.getProductsByCompany(companyId);
    }

    // ─────────────── Cart ───────────────

    function addToCart(uint256 productId, uint256 quantity) external {
        // Verify product exists and is active
        ProductLib.Product memory p = productStorage.getProduct(productId);
        require(p.isActive, "Product not active");
        cartStorage.addToCart(msg.sender, productId, quantity);
    }

    function removeFromCart(uint256 productId) external {
        cartStorage.removeFromCart(msg.sender, productId);
    }

    function getCart(address customer) external view returns (CartLib.CartItem[] memory) {
        return cartStorage.getCart(customer);
    }

    function clearCart() external {
        cartStorage.clearCart(msg.sender);
    }

    // ─────────────── Invoices ───────────────

    function createInvoice(uint256 companyId) external returns (uint256) {
        customerStorage.ensureCustomer(msg.sender);
        CartLib.CartItem[] memory items = cartStorage.getCart(msg.sender);
        uint256 invoiceId = invoiceStorage.createInvoice(msg.sender, companyId, items, productStorage);
        // Clear company items from cart after creating invoice
        cartStorage.clearCart(msg.sender);
        return invoiceId;
    }

    function getInvoice(uint256 invoiceId) external view returns (InvoiceLib.InvoiceInfo memory) {
        return invoiceStorage.getInvoiceInfo(invoiceId);
    }

    function getInvoiceItems(uint256 invoiceId) external view returns (InvoiceLib.InvoiceItem[] memory) {
        return invoiceStorage.getInvoiceItems(invoiceId);
    }

    function getCustomerInvoices(address customer) external view returns (InvoiceLib.InvoiceInfo[] memory) {
        return invoiceStorage.getCustomerInvoices(customer);
    }

    function getCompanyInvoices(uint256 companyId) external view returns (InvoiceLib.InvoiceInfo[] memory) {
        return invoiceStorage.getCompanyInvoices(companyId);
    }

    // ─────────────── Payments ───────────────

    /// @notice Process payment for an invoice. Customer must have approved this contract.
    function processPayment(uint256 invoiceId) external {
        InvoiceLib.InvoiceInfo memory inv = invoiceStorage.getInvoiceInfo(invoiceId);
        require(inv.customerAddress == msg.sender, "Not invoice owner");
        CompanyLib.Company memory company = companyStorage.getCompany(inv.companyId);

        // Decrease stock for each item
        InvoiceLib.InvoiceItem[] memory items = invoiceStorage.getInvoiceItems(invoiceId);
        for (uint256 i = 0; i < items.length; i++) {
            productStorage.decreaseStock(items[i].productId, items[i].quantity);
        }

        // Process ERC20 payment
        PaymentLib.processPayment(euroToken, msg.sender, company.companyAddress, inv.totalAmount, invoiceId);

        // Mark invoice as paid
        invoiceStorage.markPaid(invoiceId);

        // Increment customer order count
        customerStorage.incrementOrders(msg.sender);
    }

    // ─────────────── Customers ───────────────

    function getCustomer(address addr) external view returns (CustomerLib.Customer memory) {
        return customerStorage.getCustomer(addr);
    }

    function getAllCustomers() external view returns (CustomerLib.Customer[] memory) {
        return customerStorage.getAllCustomers();
    }
}
