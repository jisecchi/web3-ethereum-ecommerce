// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @title PaymentLib — EuroToken payment processing
library PaymentLib {
    event PaymentProcessed(uint256 indexed invoiceId, address indexed from, address indexed to, uint256 amount);

    error PaymentFailed();
    error ZeroAmount();

    /// @notice Transfer EuroTokens from customer to company wallet via transferFrom.
    ///         The customer must have approved this contract for >= amount first.
    function processPayment(
        IERC20 token,
        address from,
        address to,
        uint256 amount,
        uint256 invoiceId
    ) internal {
        if (amount == 0) revert ZeroAmount();
        bool success = token.transferFrom(from, to, amount);
        if (!success) revert PaymentFailed();
        emit PaymentProcessed(invoiceId, from, to, amount);
    }
}
