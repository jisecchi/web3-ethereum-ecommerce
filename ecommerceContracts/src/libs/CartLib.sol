// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title CartLib — Shopping cart management (on-chain)
library CartLib {
    struct CartItem {
        uint256 productId;
        uint256 quantity;
    }

    struct CartStorage {
        mapping(address => CartItem[]) carts;
    }

    event CartItemAdded(address indexed customer, uint256 productId, uint256 quantity);
    event CartCleared(address indexed customer);

    function addToCart(CartStorage storage s, address customer, uint256 productId, uint256 quantity) internal {
        // Check if product already in cart → update quantity
        CartItem[] storage items = s.carts[customer];
        for (uint256 i = 0; i < items.length; i++) {
            if (items[i].productId == productId) {
                items[i].quantity += quantity;
                emit CartItemAdded(customer, productId, quantity);
                return;
            }
        }
        items.push(CartItem({productId: productId, quantity: quantity}));
        emit CartItemAdded(customer, productId, quantity);
    }

    function removeFromCart(CartStorage storage s, address customer, uint256 productId) internal {
        CartItem[] storage items = s.carts[customer];
        for (uint256 i = 0; i < items.length; i++) {
            if (items[i].productId == productId) {
                items[i] = items[items.length - 1];
                items.pop();
                return;
            }
        }
    }

    function getCart(CartStorage storage s, address customer) internal view returns (CartItem[] memory) {
        return s.carts[customer];
    }

    function clearCart(CartStorage storage s, address customer) internal {
        delete s.carts[customer];
        emit CartCleared(customer);
    }

    function cartLength(CartStorage storage s, address customer) internal view returns (uint256) {
        return s.carts[customer].length;
    }
}
