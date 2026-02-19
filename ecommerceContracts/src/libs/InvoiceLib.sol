// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./CartLib.sol";
import "./ProductLib.sol";

/// @title InvoiceLib — Invoice creation from cart
library InvoiceLib {
    struct InvoiceItem {
        uint256 productId;
        uint256 quantity;
        uint256 unitPrice;
    }

    struct Invoice {
        uint256 invoiceId;
        uint256 companyId;
        address customerAddress;
        uint256 totalAmount;
        uint256 timestamp;
        bool isPaid;
        InvoiceItem[] items;
    }

    // Flat version for returning from view functions (no nested dynamic arrays)
    struct InvoiceInfo {
        uint256 invoiceId;
        uint256 companyId;
        address customerAddress;
        uint256 totalAmount;
        uint256 timestamp;
        bool isPaid;
    }

    struct InvoiceStorage {
        uint256 nextInvoiceId;
        mapping(uint256 => Invoice) invoices;
        uint256[] invoiceIds;
        mapping(address => uint256[]) customerInvoices;
        mapping(uint256 => uint256[]) companyInvoices; // companyId → invoiceId[]
    }

    event InvoiceCreated(uint256 indexed invoiceId, uint256 indexed companyId, address indexed customer, uint256 totalAmount);
    event InvoicePaid(uint256 indexed invoiceId);

    error InvoiceNotFound();
    error InvoiceAlreadyPaid();
    error EmptyCart();

    function createInvoice(
        InvoiceStorage storage s,
        address customer,
        uint256 companyId,
        CartLib.CartItem[] memory cartItems,
        ProductLib.ProductStorage storage productStorage
    ) internal returns (uint256) {
        if (cartItems.length == 0) revert EmptyCart();

        s.nextInvoiceId++;
        uint256 id = s.nextInvoiceId;

        Invoice storage inv = s.invoices[id];
        inv.invoiceId = id;
        inv.companyId = companyId;
        inv.customerAddress = customer;
        inv.timestamp = block.timestamp;
        inv.isPaid = false;

        uint256 total = 0;
        for (uint256 i = 0; i < cartItems.length; i++) {
            ProductLib.Product memory p = ProductLib.getProduct(productStorage, cartItems[i].productId);
            if (p.companyId == companyId) {
                uint256 lineTotal = p.price * cartItems[i].quantity;
                total += lineTotal;
                inv.items.push(InvoiceItem({
                    productId: cartItems[i].productId,
                    quantity: cartItems[i].quantity,
                    unitPrice: p.price
                }));
            }
        }

        inv.totalAmount = total;
        s.invoiceIds.push(id);
        s.customerInvoices[customer].push(id);
        s.companyInvoices[companyId].push(id);

        emit InvoiceCreated(id, companyId, customer, total);
        return id;
    }

    function markPaid(InvoiceStorage storage s, uint256 invoiceId) internal {
        Invoice storage inv = s.invoices[invoiceId];
        if (inv.invoiceId == 0) revert InvoiceNotFound();
        if (inv.isPaid) revert InvoiceAlreadyPaid();
        inv.isPaid = true;
        emit InvoicePaid(invoiceId);
    }

    function getInvoiceInfo(InvoiceStorage storage s, uint256 invoiceId) internal view returns (InvoiceInfo memory) {
        Invoice storage inv = s.invoices[invoiceId];
        if (inv.invoiceId == 0) revert InvoiceNotFound();
        return InvoiceInfo({
            invoiceId: inv.invoiceId,
            companyId: inv.companyId,
            customerAddress: inv.customerAddress,
            totalAmount: inv.totalAmount,
            timestamp: inv.timestamp,
            isPaid: inv.isPaid
        });
    }

    function getInvoiceItems(InvoiceStorage storage s, uint256 invoiceId) internal view returns (InvoiceItem[] memory) {
        Invoice storage inv = s.invoices[invoiceId];
        if (inv.invoiceId == 0) revert InvoiceNotFound();
        return inv.items;
    }

    function getCustomerInvoices(InvoiceStorage storage s, address customer) internal view returns (InvoiceInfo[] memory) {
        uint256[] memory ids = s.customerInvoices[customer];
        InvoiceInfo[] memory result = new InvoiceInfo[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            Invoice storage inv = s.invoices[ids[i]];
            result[i] = InvoiceInfo({
                invoiceId: inv.invoiceId,
                companyId: inv.companyId,
                customerAddress: inv.customerAddress,
                totalAmount: inv.totalAmount,
                timestamp: inv.timestamp,
                isPaid: inv.isPaid
            });
        }
        return result;
    }

    function getCompanyInvoices(InvoiceStorage storage s, uint256 companyId) internal view returns (InvoiceInfo[] memory) {
        uint256[] memory ids = s.companyInvoices[companyId];
        InvoiceInfo[] memory result = new InvoiceInfo[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            Invoice storage inv = s.invoices[ids[i]];
            result[i] = InvoiceInfo({
                invoiceId: inv.invoiceId,
                companyId: inv.companyId,
                customerAddress: inv.customerAddress,
                totalAmount: inv.totalAmount,
                timestamp: inv.timestamp,
                isPaid: inv.isPaid
            });
        }
        return result;
    }
}
