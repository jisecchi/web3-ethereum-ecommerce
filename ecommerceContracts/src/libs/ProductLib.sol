// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title ProductLib — Product CRUD with stock management
library ProductLib {
    struct Product {
        uint256 productId;
        uint256 companyId;
        string name;
        string description;
        uint256 price; // In token smallest unit (6 decimals → cents of euro)
        uint256 stock;
        string ipfsImageHash;
        bool isActive;
    }

    struct ProductStorage {
        uint256 nextProductId;
        mapping(uint256 => Product) products;
        uint256[] productIds;
        mapping(uint256 => uint256[]) companyProducts; // companyId → productId[]
    }

    event ProductAdded(uint256 indexed productId, uint256 indexed companyId, string name, uint256 price);
    event ProductUpdated(uint256 indexed productId);
    event ProductDeactivated(uint256 indexed productId);

    error ProductNotFound();
    error InsufficientStock();

    function addProduct(
        ProductStorage storage s,
        uint256 companyId,
        string memory name,
        string memory description,
        uint256 price,
        uint256 stock,
        string memory ipfsImageHash
    ) internal returns (uint256) {
        s.nextProductId++;
        uint256 id = s.nextProductId;

        s.products[id] = Product({
            productId: id,
            companyId: companyId,
            name: name,
            description: description,
            price: price,
            stock: stock,
            ipfsImageHash: ipfsImageHash,
            isActive: true
        });
        s.productIds.push(id);
        s.companyProducts[companyId].push(id);

        emit ProductAdded(id, companyId, name, price);
        return id;
    }

    function updateProduct(
        ProductStorage storage s,
        uint256 productId,
        uint256 price,
        uint256 stock
    ) internal {
        Product storage p = s.products[productId];
        if (p.productId == 0) revert ProductNotFound();
        p.price = price;
        p.stock = stock;
        emit ProductUpdated(productId);
    }

    function deactivateProduct(ProductStorage storage s, uint256 productId) internal {
        Product storage p = s.products[productId];
        if (p.productId == 0) revert ProductNotFound();
        p.isActive = false;
        emit ProductDeactivated(productId);
    }

    function getProduct(ProductStorage storage s, uint256 productId) internal view returns (Product memory) {
        Product memory p = s.products[productId];
        if (p.productId == 0) revert ProductNotFound();
        return p;
    }

    function getAllProducts(ProductStorage storage s) internal view returns (Product[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < s.productIds.length; i++) {
            if (s.products[s.productIds[i]].isActive) count++;
        }
        Product[] memory result = new Product[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < s.productIds.length; i++) {
            Product memory p = s.products[s.productIds[i]];
            if (p.isActive) {
                result[idx] = p;
                idx++;
            }
        }
        return result;
    }

    function getProductsByCompany(ProductStorage storage s, uint256 companyId) internal view returns (Product[] memory) {
        uint256[] memory ids = s.companyProducts[companyId];
        uint256 count = 0;
        for (uint256 i = 0; i < ids.length; i++) {
            if (s.products[ids[i]].isActive) count++;
        }
        Product[] memory result = new Product[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < ids.length; i++) {
            Product memory p = s.products[ids[i]];
            if (p.isActive) {
                result[idx] = p;
                idx++;
            }
        }
        return result;
    }

    function decreaseStock(ProductStorage storage s, uint256 productId, uint256 quantity) internal {
        Product storage p = s.products[productId];
        if (p.productId == 0) revert ProductNotFound();
        if (p.stock < quantity) revert InsufficientStock();
        p.stock -= quantity;
    }
}
